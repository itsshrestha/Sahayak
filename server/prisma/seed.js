/**
 * StuHelper — Rich Seed Data
 * Includes: categories, locations, users, providers, services, availability,
 *           bookings (various statuses), reviews, favorites, notifications, and sample conversations.
 *
 * All passwords: password123
 */

import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── Helpers ────────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function dateStr(d) {
  return d.toISOString().split('T')[0];
}

// ─── Categories ─────────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: 'Electrician',         description: 'Wiring, installation & electrical repairs.' },
  { name: 'Plumber',             description: 'Pipes, leaks & bathroom fittings.' },
  { name: 'Carpenter',           description: 'Furniture, cabinets & woodwork.' },
  { name: 'Painter',             description: 'Interior & exterior painting services.' },
  { name: 'Cleaner',             description: 'Home, office & deep cleaning.' },
  { name: 'Mechanic',            description: 'Bike & car servicing.' },
  { name: 'Photographer',        description: 'Weddings, events & portraits.' },
  { name: 'Tutor',               description: 'Academic tutoring for all grades.' },
  { name: 'Computer Technician', description: 'PC repair, software & networking.' },
  { name: 'Mobile Repair',       description: 'Screen, battery & mobile fixes.' },
  { name: 'Appliance Repair',    description: 'Fridge, washing machine & AC.' },
  { name: 'Beauty & Salon',      description: 'Haircut, makeup & beauty.' },
  { name: 'Event Services',      description: 'Decoration, catering & event planning.' },
  { name: 'Home Maintenance',    description: 'General home repairs.' },
  { name: 'Construction',        description: 'Building & civil work.' },
  { name: 'Moving & Transportation', description: 'Relocation & delivery.' },
  { name: 'Other',               description: 'Other local services.' },
];

// ─── Provider definitions ────────────────────────────────────────────────────

const PROVIDERS = [
  {
    email: 'rajesh.electric@example.com',
    fullName: 'Rajesh Karki',
    phone: '9802100001',
    businessName: 'Rajesh Electrical Services',
    description: 'Certified electrician with 8+ years experience. Specializes in home wiring, solar panel installation, and emergency call-outs across Bagmati province.',
    city: 'Kathmandu', province: 'Bagmati', area: 'Baneshwor',
    years: 8, status: 'APPROVED', rating: 4.8, reviews: 42, jobs: 127,
    category: 'Electrician',
    services: [
      { name: 'Home Electrical Wiring',     price: 2500,  duration: 120, pricingType: 'STARTING_FROM' },
      { name: 'Socket & Switch Repair',     price: 500,   duration: 60,  pricingType: 'FIXED' },
      { name: 'Solar Panel Installation',   price: 15000, duration: 480, pricingType: 'STARTING_FROM' },
    ],
  },
  {
    email: 'maya.plumbing@example.com',
    fullName: 'Maya Shrestha',
    phone: '9802100002',
    businessName: 'Maya Plumbing Co.',
    description: 'Experienced plumber handling leak repairs, bathroom fittings, and pipeline installation. Quick response guaranteed within Kathmandu Valley.',
    city: 'Kathmandu', province: 'Bagmati', area: 'Patan',
    years: 6, status: 'APPROVED', rating: 4.6, reviews: 31, jobs: 89,
    category: 'Plumber',
    services: [
      { name: 'Leak Repair',            price: 800,  duration: 90,  pricingType: 'STARTING_FROM' },
      { name: 'Bathroom Fitting',       price: 4500, duration: 240, pricingType: 'STARTING_FROM' },
      { name: 'Pipeline Installation',  price: 6000, duration: 300, pricingType: 'STARTING_FROM' },
    ],
  },
  {
    email: 'hari.clean@example.com',
    fullName: 'Hari Poudel',
    phone: '9802100003',
    businessName: 'CleanNest Kathmandu',
    description: 'Professional home and office deep cleaning using eco-friendly, non-toxic supplies. Team of 3 trained cleaners. Trusted by 140+ households.',
    city: 'Lalitpur', province: 'Bagmati', area: 'Jawalakhel',
    years: 4, status: 'APPROVED', rating: 4.9, reviews: 55, jobs: 140,
    category: 'Cleaner',
    services: [
      { name: 'Home Deep Clean (3BHK)',  price: 4500, duration: 300, pricingType: 'FIXED' },
      { name: 'Office Cleaning',         price: 3000, duration: 240, pricingType: 'HOURLY' },
      { name: 'Post-Construction Clean', price: 8000, duration: 480, pricingType: 'STARTING_FROM' },
    ],
  },
  {
    email: 'prakash.tutor@example.com',
    fullName: 'Prakash Basnet',
    phone: '9802100004',
    businessName: 'Basnet Tutoring Center',
    description: 'SEE and +2 Math & Science tutoring by IIT-trained educator. Online and in-person sessions. 95% of students improved by at least one grade.',
    city: 'Pokhara', province: 'Gandaki', area: 'Lakeside',
    years: 10, status: 'APPROVED', rating: 4.7, reviews: 28, jobs: 64,
    category: 'Tutor',
    services: [
      { name: 'Math Tutoring (1hr)',    price: 700,  duration: 60,  pricingType: 'HOURLY' },
      { name: 'Science Tutoring (1hr)', price: 700,  duration: 60,  pricingType: 'HOURLY' },
      { name: 'SEE Crash Course (10h)', price: 5500, duration: 600, pricingType: 'FIXED' },
    ],
  },
  {
    email: 'nisha.photo@example.com',
    fullName: 'Nisha Rai',
    phone: '9802100005',
    businessName: 'Lens & Light Studio',
    description: 'Award-winning photographer specializing in wedding, event, and portrait photography across Bagmati. Cinematic editing, fast delivery.',
    city: 'Bhaktapur', province: 'Bagmati', area: 'Suryabinayak',
    years: 7, status: 'APPROVED', rating: 4.5, reviews: 19, jobs: 52,
    category: 'Photographer',
    services: [
      { name: 'Wedding Photography (full day)', price: 35000, duration: 480, pricingType: 'FIXED' },
      { name: 'Event Photography (4h)',         price: 12000, duration: 240, pricingType: 'FIXED' },
      { name: 'Portrait Session',               price: 5000,  duration: 120, pricingType: 'STARTING_FROM' },
    ],
  },
  {
    email: 'kiran.mech@example.com',
    fullName: 'Kiran Thapa',
    phone: '9802100006',
    businessName: 'Thapa Auto Care',
    description: 'Bike and car servicing, diagnostics, oil changes, and on-site roadside support in Biratnagar. 12 years of expertise with all major brands.',
    city: 'Biratnagar', province: 'Koshi', area: 'Traffic Chowk',
    years: 12, status: 'APPROVED', rating: 4.4, reviews: 37, jobs: 210,
    category: 'Mechanic',
    services: [
      { name: 'Bike Full Service',        price: 1800, duration: 150, pricingType: 'FIXED' },
      { name: 'Car Oil Change & Filter',  price: 2800, duration: 90,  pricingType: 'FIXED' },
      { name: 'On-Site Diagnostics',      price: 1500, duration: 60,  pricingType: 'FIXED' },
    ],
  },
  {
    email: 'suman.carpenter@example.com',
    fullName: 'Suman Tamang',
    phone: '9802100007',
    businessName: 'Tamang Woodcraft',
    description: 'Custom furniture, cabinets, and wooden interiors. Craftsmanship with 15 years of experience. Free home visit and estimate.',
    city: 'Kathmandu', province: 'Bagmati', area: 'Kalanki',
    years: 15, status: 'APPROVED', rating: 4.6, reviews: 24, jobs: 78,
    category: 'Carpenter',
    services: [
      { name: 'Custom Wardrobe',      price: 25000, duration: 480, pricingType: 'STARTING_FROM' },
      { name: 'Door Frame Repair',    price: 2500,  duration: 120, pricingType: 'FIXED' },
      { name: 'Kitchen Cabinet',      price: 40000, duration: 960, pricingType: 'STARTING_FROM' },
    ],
  },
  {
    email: 'rupa.beauty@example.com',
    fullName: 'Rupa Gurung',
    phone: '9802100008',
    businessName: 'Rupa Beauty Parlour',
    description: 'Professional makeup artist, hair stylist, and beauty therapist. Bridal packages, event makeup, and home visits available.',
    city: 'Pokhara', province: 'Gandaki', area: 'Lakeside',
    years: 9, status: 'APPROVED', rating: 4.8, reviews: 61, jobs: 185,
    category: 'Beauty & Salon',
    services: [
      { name: 'Bridal Makeup Package', price: 12000, duration: 240, pricingType: 'FIXED' },
      { name: 'Party Makeup',          price: 3500,  duration: 90,  pricingType: 'FIXED' },
      { name: 'Haircut & Style',       price: 800,   duration: 60,  pricingType: 'FIXED' },
    ],
  },
  {
    email: 'dipesh.pc@example.com',
    fullName: 'Dipesh Maharjan',
    phone: '9802100009',
    businessName: 'TechFix Kathmandu',
    description: 'Laptop & PC repair, OS installation, networking, antivirus, and data recovery. Same-day service in Lalitpur and surroundings.',
    city: 'Lalitpur', province: 'Bagmati', area: 'Kupandole',
    years: 5, status: 'APPROVED', rating: 4.3, reviews: 18, jobs: 95,
    category: 'Computer Technician',
    services: [
      { name: 'Laptop Repair',          price: 1500, duration: 120, pricingType: 'STARTING_FROM' },
      { name: 'OS Reinstall',           price: 800,  duration: 60,  pricingType: 'FIXED' },
      { name: 'Network Setup (Home)',   price: 2500, duration: 90,  pricingType: 'FIXED' },
    ],
  },
  {
    email: 'gopal.maintenance@example.com',
    fullName: 'Gopal Magar',
    phone: '9802100010',
    businessName: 'Magar Home Maintenance',
    description: 'General home repairs and maintenance. Still building a reputation on StuHelper.',
    city: 'Butwal', province: 'Lumbini', area: 'Traffic Chowk',
    years: 3, status: 'PENDING', rating: 0, reviews: 0, jobs: 0,
    category: 'Home Maintenance',
    services: [{ name: 'General Repair Visit', price: 1000, duration: 90, pricingType: 'FIXED' }],
  },
];

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 Seeding StuHelper with rich dataset…');

  // Clear existing data in dependency order
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.portfolioImage.deleteMany();
  await prisma.verificationRequest.deleteMany();
  await prisma.service.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.blockedDate.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.category.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 12);

  // ── Admin ────────────────────────────────────────────────────────────────
  await prisma.user.create({
    data: {
      email: 'admin@stuhelper.np',
      passwordHash,
      fullName: 'StuHelper Admin',
      role: 'ADMIN',
      phone: '9800000000',
    },
  });

  // ── Customers ────────────────────────────────────────────────────────────
  const customerDefs = [
    { email: 'anita@example.com', fullName: 'Anita Gurung',    phone: '9801111001' },
    { email: 'binod@example.com', fullName: 'Binod Adhikari',  phone: '9801111002' },
    { email: 'sita@example.com',  fullName: 'Sita Maharjan',   phone: '9801111003' },
    { email: 'ram@example.com',   fullName: 'Ram Bahadur KC',  phone: '9801111004' },
    { email: 'priya@example.com', fullName: 'Priya Thapa',     phone: '9801111005' },
  ];
  const customers = await Promise.all(
    customerDefs.map((c) =>
      prisma.user.create({ data: { ...c, passwordHash, role: 'CUSTOMER' } })
    )
  );
  const [anita, binod, sita, ram, priya] = customers;

  // ── Locations ─────────────────────────────────────────────────────────────
  const locationData = [
    { province: 'Bagmati', city: 'Kathmandu', area: 'Thamel' },
    { province: 'Bagmati', city: 'Kathmandu', area: 'Baneshwor' },
    { province: 'Bagmati', city: 'Kathmandu', area: 'Kalanki' },
    { province: 'Bagmati', city: 'Lalitpur',  area: 'Patan' },
    { province: 'Bagmati', city: 'Lalitpur',  area: 'Jawalakhel' },
    { province: 'Bagmati', city: 'Lalitpur',  area: 'Kupandole' },
    { province: 'Bagmati', city: 'Bhaktapur', area: 'Suryabinayak' },
    { province: 'Gandaki', city: 'Pokhara',   area: 'Lakeside' },
    { province: 'Koshi',   city: 'Biratnagar',area: 'Traffic Chowk' },
    { province: 'Lumbini', city: 'Butwal',    area: 'Traffic Chowk' },
  ];
  for (const loc of locationData) {
    await prisma.location.upsert({
      where: { province_city_area: loc },
      create: loc,
      update: {},
    });
  }

  // ── Categories ───────────────────────────────────────────────────────────
  const categoryMap = {};
  for (const cat of CATEGORIES) {
    const c = await prisma.category.create({
      data: {
        name: cat.name,
        slug: slugify(cat.name),
        description: cat.description,
        icon: slugify(cat.name),
        isActive: true,
      },
    });
    categoryMap[cat.name] = c;
  }

  // ── Providers ─────────────────────────────────────────────────────────────
  const providerMap = {};   // businessName → { user, profile, services[] }
  for (const def of PROVIDERS) {
    const user = await prisma.user.create({
      data: {
        email: def.email,
        passwordHash,
        fullName: def.fullName,
        phone: def.phone,
        role: 'PROVIDER',
      },
    });

    const profile = await prisma.providerProfile.create({
      data: {
        userId: user.id,
        businessName: def.businessName,
        description: def.description,
        phone: def.phone,
        email: def.email,
        province: def.province,
        city: def.city,
        area: def.area,
        yearsOfExperience: def.years,
        verificationStatus: def.status,
        averageRating: def.rating,
        reviewCount: def.reviews,
        completedJobs: def.jobs,
      },
    });

    // Availability — Mon-Sat 09:00–18:00
    for (const day of ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']) {
      await prisma.availability.create({
        data: { providerId: profile.id, dayOfWeek: day, startTime: '09:00', endTime: '18:00' },
      });
    }

    // Services
    const catObj = categoryMap[def.category];
    const createdServices = [];
    for (const svc of def.services) {
      const s = await prisma.service.create({
        data: {
          providerId: profile.id,
          categoryId: catObj.id,
          name: svc.name,
          description: `${svc.name} by ${def.businessName}. Professional service guaranteed.`,
          price: svc.price,
          pricingType: svc.pricingType || 'STARTING_FROM',
          duration: svc.duration,
          isActive: true,
        },
      });
      createdServices.push(s);
    }

    // Verification request for APPROVED providers
    if (def.status === 'APPROVED') {
      await prisma.verificationRequest.create({
        data: {
          userId: user.id,
          providerId: profile.id,
          documentUrl: `https://docs.stuhelper.np/docs/${slugify(def.businessName)}-id.pdf`,
          notes: 'Documents submitted for identity verification.',
          status: 'APPROVED',
          reviewedAt: daysAgo(10),
          reviewNotes: 'All documents verified. Provider approved.',
        },
      });
    }

    providerMap[def.businessName] = { user, profile, services: createdServices };
  }

  // ── Bookings, Reviews, Notifications ──────────────────────────────────────

  const { profile: rajeshProfile, services: rajeshServices } =
    providerMap['Rajesh Electrical Services'];
  const { profile: mayaProfile, services: mayaServices } =
    providerMap['Maya Plumbing Co.'];
  const { profile: hariProfile, services: hariServices } =
    providerMap['CleanNest Kathmandu'];
  const { profile: nishaProfile, services: nishaServices } =
    providerMap['Lens & Light Studio'];
  const { profile: rupaProfile, services: rupaServices } =
    providerMap['Rupa Beauty Parlour'];
  const { profile: kiranProfile, services: kiranServices } =
    providerMap['Thapa Auto Care'];

  // Helper: create booking + optional review + optional notification
  async function createBooking({
    customer, provider, service, daysOffset, startTime = '10:00', status,
    note = '', reviewRating = null, reviewComment = null,
    price = null,
  }) {
    const bookingDate = daysAgo(daysOffset);
    const endTime = `${parseInt(startTime) + 1}:00`;
    const bookingPrice = price ?? service.price;

    const booking = await prisma.booking.create({
      data: {
        customerId: customer.id,
        providerId: provider.id,
        serviceId: service.id,
        bookingDate,
        startTime,
        endTime,
        customerNote: note,
        location: `${provider.city}, ${provider.province}`,
        price: bookingPrice,
        status,
        paymentStatus: status === 'COMPLETED' ? 'PAID' : 'UNPAID',
        cancelReason: status === 'CANCELLED' ? 'Customer cancelled due to schedule conflict.' : null,
      },
    });

    if (status === 'COMPLETED' && reviewRating) {
      await prisma.review.create({
        data: {
          bookingId: booking.id,
          customerId: customer.id,
          providerId: provider.id,
          rating: reviewRating,
          comment: reviewComment,
        },
      });
    }

    // Notification to customer about booking
    const notifMessages = {
      PENDING:     ['New Booking Requested',           'NEW_BOOKING'],
      ACCEPTED:    ['Booking Accepted! 🎉',             'BOOKING_ACCEPTED'],
      REJECTED:    ['Booking Rejected',                'BOOKING_REJECTED'],
      CANCELLED:   ['Booking Cancelled',               'BOOKING_CANCELLED'],
      IN_PROGRESS: ['Service In Progress',             'BOOKING_ACCEPTED'],
      COMPLETED:   ['Service Completed — Rate Now!',   'BOOKING_COMPLETED'],
    };

    const [title, type] = notifMessages[status] || ['Booking Update', 'NEW_BOOKING'];
    await prisma.notification.create({
      data: {
        userId: customer.id,
        type,
        title,
        message: `${service.name} with ${provider.businessName}.`,
        relatedEntityId: booking.id,
        isRead: status === 'COMPLETED' || status === 'ACCEPTED',
      },
    });

    return booking;
  }

  // Anita's bookings
  await createBooking({ customer: anita, provider: rajeshProfile, service: rajeshServices[0], daysOffset: 30, status: 'COMPLETED', reviewRating: 5, reviewComment: 'Rajesh was punctual, professional, and cleaned up after himself. Excellent work!', startTime: '10:00' });
  await createBooking({ customer: anita, provider: mayaProfile, service: mayaServices[0], daysOffset: 14, status: 'COMPLETED', reviewRating: 4, reviewComment: 'Fixed the leak quickly. A bit pricey but quality work.', startTime: '11:00' });
  await createBooking({ customer: anita, provider: hariProfile, service: hariServices[0], daysOffset: 5, status: 'IN_PROGRESS', startTime: '09:00' });
  await createBooking({ customer: anita, provider: nishaProfile, service: nishaServices[0], daysOffset: -7, status: 'ACCEPTED', startTime: '08:00', note: 'My sister\'s wedding reception. Please arrive 30 min early.' });

  // Binod's bookings
  await createBooking({ customer: binod, provider: hariProfile, service: hariServices[0], daysOffset: 20, status: 'COMPLETED', reviewRating: 5, reviewComment: 'Absolutely spotless! The team was efficient and used great products. Will definitely rebook.', startTime: '10:00' });
  await createBooking({ customer: binod, provider: rajeshProfile, service: rajeshServices[1], daysOffset: 8, status: 'COMPLETED', reviewRating: 4, reviewComment: 'Quick fix on the switch. Very responsive.', startTime: '14:00' });
  await createBooking({ customer: binod, provider: kiranProfile, service: kiranServices[0], daysOffset: 3, status: 'PENDING', startTime: '13:00', note: 'Pulsar 220 — needs full service including chain.' });

  // Sita's bookings
  await createBooking({ customer: sita, provider: rupaProfile, service: rupaServices[0], daysOffset: 60, status: 'COMPLETED', reviewRating: 5, reviewComment: 'Rupa is incredibly talented! Everyone at my wedding complimented the makeup. Highly recommend!', startTime: '06:00' });
  await createBooking({ customer: sita, provider: rupaProfile, service: rupaServices[2], daysOffset: 10, status: 'COMPLETED', reviewRating: 5, reviewComment: 'Perfect cut. Knows exactly what suits your face.', startTime: '11:00' });
  await createBooking({ customer: sita, provider: mayaProfile, service: mayaServices[1], daysOffset: -3, status: 'PENDING', startTime: '10:00', note: 'Complete bathroom overhaul. Please bring a full set of tools.' });

  // Ram's bookings
  await createBooking({ customer: ram, provider: kiranProfile, service: kiranServices[1], daysOffset: 45, status: 'COMPLETED', reviewRating: 4, reviewComment: 'Done in under an hour. Friendly staff.', startTime: '10:00' });
  await createBooking({ customer: ram, provider: rajeshProfile, service: rajeshServices[0], daysOffset: -5, status: 'ACCEPTED', startTime: '09:00', note: 'Need a new electrical line for AC installation.' });
  await createBooking({ customer: ram, provider: hariProfile, service: hariServices[1], daysOffset: 2, status: 'CANCELLED', startTime: '15:00' });

  // Priya's bookings
  await createBooking({ customer: priya, provider: nishaProfile, service: nishaServices[1], daysOffset: 15, status: 'COMPLETED', reviewRating: 4, reviewComment: 'Great shots. Very creative framing. Minor delay but worth the wait.', startTime: '16:00' });
  await createBooking({ customer: priya, provider: rupaProfile, service: rupaServices[1], daysOffset: -2, status: 'ACCEPTED', startTime: '17:00', note: 'Birthday party makeup for my daughter. Subtle and elegant please.' });

  // ── Favorites ─────────────────────────────────────────────────────────────
  const favPairs = [
    [anita.id, rajeshProfile.id],
    [anita.id, hariProfile.id],
    [anita.id, nishaProfile.id],
    [binod.id, hariProfile.id],
    [binod.id, rupaProfile.id],
    [sita.id, rupaProfile.id],
    [sita.id, mayaProfile.id],
    [ram.id,  rajeshProfile.id],
    [priya.id, nishaProfile.id],
    [priya.id, rupaProfile.id],
  ];
  for (const [customerId, providerId] of favPairs) {
    await prisma.favorite.upsert({
      where: { customerId_providerId: { customerId, providerId } },
      create: { customerId, providerId },
      update: {},
    });
  }

  // ── Sample Conversations & Messages ───────────────────────────────────────
  async function seedConversation(customer, provider, msgs) {
    const conv = await prisma.conversation.create({
      data: { customerId: customer.id, providerId: provider.id },
    });

    for (const msg of msgs) {
      await prisma.message.create({
        data: {
          conversationId: conv.id,
          senderId: msg.fromCustomer ? customer.id : provider.userId,
          body: msg.body,
          isRead: msg.isRead ?? true,
        },
      });
    }

    await prisma.conversation.update({
      where: { id: conv.id },
      data: { updatedAt: new Date() },
    });

    return conv;
  }

  await seedConversation(anita, rajeshProfile, [
    { fromCustomer: true,  body: 'Hello Rajesh! I need electrical wiring done in my new flat. Can you come for a quote?' },
    { fromCustomer: false, body: 'Hi Anita! Of course, I can visit this week. What area are you in?' },
    { fromCustomer: true,  body: "I'm in Baneshwor. Thursday morning works for me." },
    { fromCustomer: false, body: "Perfect! I'll be there at 10 AM Thursday. Please keep the main switch accessible." },
    { fromCustomer: true,  body: "Sure, see you then. Thank you!" },
  ]);

  await seedConversation(binod, hariProfile, [
    { fromCustomer: true,  body: "Hi Hari, interested in your deep cleaning service for a 3BHK flat." },
    { fromCustomer: false, body: "Great! We can do it on weekdays. How many rooms and bathrooms?" },
    { fromCustomer: true,  body: "3 bedrooms, 2 bathrooms, living room and kitchen." },
    { fromCustomer: false, body: "That would be NPR 4,500 for the full clean. We bring all supplies!" },
    { fromCustomer: true,  body: "Sounds good. Booked for next Monday at 10!" },
    { fromCustomer: false, body: "Confirmed! See you Monday. Our team of 3 will arrive on time.", isRead: false },
  ]);

  await seedConversation(sita, rupaProfile, [
    { fromCustomer: true,  body: "Rupa didi, I have a wedding in 2 weeks. Is your bridal package available?" },
    { fromCustomer: false, body: "Yes! I still have a slot available. What's the wedding date?" },
    { fromCustomer: true,  body: "October 5th. I'd love a soft, traditional look." },
    { fromCustomer: false, body: "Perfect! I'll create a look inspired by traditional Newari bridal. I'll also do a trial session 2 days before." },
    { fromCustomer: true,  body: "That's wonderful! I'm so excited 😊" },
    { fromCustomer: false, body: "Me too! Let's make it beautiful. I've added your booking to my calendar.", isRead: false },
  ]);

  // ── Notification extras ───────────────────────────────────────────────────
  await prisma.notification.createMany({
    data: [
      {
        userId: anita.id,
        type: 'NEW_MESSAGE',
        title: 'New message from Rajesh Electrical Services',
        message: 'Perfect! I\'ll be there at 10 AM Thursday...',
        isRead: false,
        relatedEntityId: null,
      },
      {
        userId: binod.id,
        type: 'NEW_MESSAGE',
        title: 'New message from CleanNest Kathmandu',
        message: 'Confirmed! See you Monday. Our team of 3 will arrive on time.',
        isRead: false,
        relatedEntityId: null,
      },
      {
        userId: sita.id,
        type: 'BOOKING_ACCEPTED',
        title: 'Booking Confirmed! 🎉',
        message: 'Bridal Makeup Package with Rupa Beauty Parlour.',
        isRead: false,
        relatedEntityId: null,
      },
      {
        userId: ram.id,
        type: 'PROVIDER_APPROVED',
        title: 'Provider Verified',
        message: 'Rajesh Electrical Services is now a verified provider.',
        isRead: true,
        relatedEntityId: null,
      },
    ],
  });

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log('\n✅ Seed complete!');
  console.log('─────────────────────────────────────────────────────────────');
  console.log('Admin:     admin@stuhelper.np');
  console.log('Customers: anita / binod / sita / ram / priya @example.com');
  console.log('Providers: 10 providers seeded (9 approved, 1 pending)');
  console.log('Password:  password123 (all accounts)');
  console.log('─────────────────────────────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
