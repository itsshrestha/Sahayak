import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import {
  dayOfWeekFromDate,
  formatDateOnly,
  generateSlots,
  parseDateOnly,
  timeToMinutes,
} from '../utils/time.js';

const ACTIVE_BOOKING_STATUSES = ['PENDING', 'ACCEPTED', 'IN_PROGRESS'];

async function requireProviderForUser(userId) {
  const provider = await prisma.providerProfile.findUnique({ where: { userId } });
  if (!provider) {
    throw new AppError('Create a provider profile before managing availability.', {
      status: 400,
      error: 'PROFILE_REQUIRED',
    });
  }
  return provider;
}

export async function getAvailabilityByProviderId(providerId) {
  const provider = await prisma.providerProfile.findUnique({ where: { id: providerId } });
  if (!provider) {
    throw new AppError('Provider not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const [windows, blockedDates] = await Promise.all([
    prisma.availability.findMany({
      where: { providerId, isActive: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    }),
    prisma.blockedDate.findMany({
      where: {
        providerId,
        date: { gte: new Date(new Date().toISOString().slice(0, 10)) },
      },
      orderBy: { date: 'asc' },
      take: 90,
    }),
  ]);

  return {
    providerId,
    windows,
    blockedDates: blockedDates.map((b) => ({
      ...b,
      date: formatDateOnly(b.date),
    })),
  };
}

export async function getMyAvailability(userId) {
  const provider = await requireProviderForUser(userId);
  const [windows, blockedDates] = await Promise.all([
    prisma.availability.findMany({
      where: { providerId: provider.id },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    }),
    prisma.blockedDate.findMany({
      where: { providerId: provider.id },
      orderBy: { date: 'asc' },
    }),
  ]);

  return {
    providerId: provider.id,
    windows,
    blockedDates: blockedDates.map((b) => ({
      ...b,
      date: formatDateOnly(b.date),
    })),
  };
}

/** Replace the provider's weekly schedule in one transaction. */
export async function setWeeklyAvailability(userId, windows) {
  const provider = await requireProviderForUser(userId);

  return prisma.$transaction(async (tx) => {
    await tx.availability.deleteMany({ where: { providerId: provider.id } });
    await tx.availability.createMany({
      data: windows.map((w) => ({
        providerId: provider.id,
        dayOfWeek: w.dayOfWeek,
        startTime: w.startTime,
        endTime: w.endTime,
        isActive: w.isActive ?? true,
      })),
    });

    return tx.availability.findMany({
      where: { providerId: provider.id },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  });
}

export async function updateAvailabilityWindow(userId, input) {
  const provider = await requireProviderForUser(userId);
  const existing = await prisma.availability.findUnique({ where: { id: input.id } });

  if (!existing || existing.providerId !== provider.id) {
    throw new AppError('Availability window not found.', {
      status: 404,
      error: 'NOT_FOUND',
    });
  }

  const startTime = input.startTime ?? existing.startTime;
  const endTime = input.endTime ?? existing.endTime;
  if (startTime >= endTime) {
    throw new AppError('startTime must be before endTime.', {
      status: 422,
      error: 'VALIDATION_ERROR',
    });
  }

  return prisma.availability.update({
    where: { id: input.id },
    data: {
      ...(input.dayOfWeek !== undefined ? { dayOfWeek: input.dayOfWeek } : {}),
      ...(input.startTime !== undefined ? { startTime: input.startTime } : {}),
      ...(input.endTime !== undefined ? { endTime: input.endTime } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

export async function createBlockedDate(userId, input) {
  const provider = await requireProviderForUser(userId);
  const date = parseDateOnly(input.date);
  if (!date) {
    throw new AppError('Invalid date.', { status: 422, error: 'VALIDATION_ERROR' });
  }

  return prisma.blockedDate.create({
    data: {
      providerId: provider.id,
      date,
      startTime: input.startTime || null,
      endTime: input.endTime || null,
      reason: input.reason || null,
    },
  }).then((b) => ({ ...b, date: formatDateOnly(b.date) }));
}

export async function deleteBlockedDate(userId, blockedId) {
  const provider = await requireProviderForUser(userId);
  const existing = await prisma.blockedDate.findUnique({ where: { id: blockedId } });

  if (!existing || existing.providerId !== provider.id) {
    throw new AppError('Blocked date not found.', { status: 404, error: 'NOT_FOUND' });
  }

  await prisma.blockedDate.delete({ where: { id: blockedId } });
  return { id: blockedId };
}

/**
 * Core validation used by slot preview (Phase 4) and booking create (Phase 5).
 */
export async function getBusyRangesForDate(providerId, date) {
  const dateOnly = parseDateOnly(formatDateOnly(date));
  const blocked = await prisma.blockedDate.findMany({
    where: { providerId, date: dateOnly },
  });

  const busy = [];

  for (const block of blocked) {
    if (!block.startTime || !block.endTime) {
      // Full day block
      busy.push({ startTime: '00:00', endTime: '23:59', source: 'blocked' });
    } else {
      busy.push({
        startTime: block.startTime,
        endTime: block.endTime,
        source: 'blocked',
      });
    }
  }

  const bookings = await prisma.booking.findMany({
    where: {
      providerId,
      bookingDate: dateOnly,
      status: { in: ACTIVE_BOOKING_STATUSES },
    },
    select: { startTime: true, endTime: true, id: true },
  });

  for (const booking of bookings) {
    busy.push({
      startTime: booking.startTime,
      endTime: booking.endTime,
      source: 'booking',
      bookingId: booking.id,
    });
  }

  return busy;
}

export async function getAvailableSlots(providerId, { date, duration = 60, serviceId } = {}) {
  const provider = await prisma.providerProfile.findUnique({ where: { id: providerId } });
  if (!provider) {
    throw new AppError('Provider not found.', { status: 404, error: 'NOT_FOUND' });
  }

  const parsedDate = parseDateOnly(date);
  if (!parsedDate) {
    throw new AppError('date is required as YYYY-MM-DD.', {
      status: 422,
      error: 'VALIDATION_ERROR',
    });
  }

  let durationMinutes = Number(duration) || 60;

  if (serviceId) {
    const service = await prisma.service.findFirst({
      where: { id: serviceId, providerId, isActive: true },
    });
    if (!service) {
      throw new AppError('Service not found for this provider.', {
        status: 404,
        error: 'NOT_FOUND',
      });
    }
    if (service.duration) durationMinutes = service.duration;
  }

  if (durationMinutes < 15 || durationMinutes > 8 * 60) {
    throw new AppError('Duration must be between 15 and 480 minutes.', {
      status: 422,
      error: 'VALIDATION_ERROR',
    });
  }

  const dayOfWeek = dayOfWeekFromDate(parsedDate);
  const windows = await prisma.availability.findMany({
    where: { providerId, dayOfWeek, isActive: true },
    orderBy: { startTime: 'asc' },
  });

  if (!windows.length) {
    return {
      date,
      dayOfWeek,
      durationMinutes,
      slots: [],
      message: 'Provider is not available on this day.',
    };
  }

  const busyRanges = await getBusyRangesForDate(providerId, parsedDate);
  const fullDayBlocked = busyRanges.some(
    (b) => b.source === 'blocked' && timeToMinutes(b.startTime) === 0 && timeToMinutes(b.endTime) >= 23 * 60 + 59
  );

  if (fullDayBlocked) {
    return {
      date,
      dayOfWeek,
      durationMinutes,
      slots: [],
      message: 'Provider has blocked this date.',
    };
  }

  const slots = generateSlots(windows, busyRanges, durationMinutes);

  return {
    date,
    dayOfWeek,
    durationMinutes,
    slots,
    message: slots.length ? null : 'No open slots for this date.',
  };
}

/**
 * Validate that a proposed booking slot is free.
 * Returns void or throws AppError with BOOKING_CONFLICT / validation errors.
 */
export async function assertSlotAvailable({
  providerId,
  date,
  startTime,
  endTime,
}) {
  const parsedDate = typeof date === 'string' ? parseDateOnly(date) : date;
  if (!parsedDate) {
    throw new AppError('Invalid booking date.', { status: 422, error: 'VALIDATION_ERROR' });
  }

  if (timeToMinutes(startTime) >= timeToMinutes(endTime)) {
    throw new AppError('Invalid time range.', { status: 422, error: 'VALIDATION_ERROR' });
  }

  const dayOfWeek = dayOfWeekFromDate(parsedDate);
  const windows = await prisma.availability.findMany({
    where: { providerId, dayOfWeek, isActive: true },
  });

  const fitsWindow = windows.some(
    (w) => startTime >= w.startTime && endTime <= w.endTime
  );

  if (!fitsWindow) {
    throw new AppError('Selected time is outside the provider schedule.', {
      status: 409,
      error: 'BOOKING_CONFLICT',
    });
  }

  const busyRanges = await getBusyRangesForDate(providerId, parsedDate);
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const conflict = busyRanges.some((busy) => {
    const bStart = timeToMinutes(busy.startTime);
    const bEnd = timeToMinutes(busy.endTime);
    return start < bEnd && bStart < end;
  });

  if (conflict) {
    throw new AppError('The selected time slot is no longer available.', {
      status: 409,
      error: 'BOOKING_CONFLICT',
    });
  }
}
