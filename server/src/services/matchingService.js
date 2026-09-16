/**
 * Explainable provider matching.
 * Weights are easy to retune without touching callers.
 */
export const MATCH_WEIGHTS = {
  category: 0.4,
  location: 0.25,
  availability: 0.15,
  rating: 0.1,
  price: 0.1,
};

function clamp01(n) {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function normalize(str) {
  return (str || '').toString().trim().toLowerCase();
}

/**
 * @param {object} provider - provider with services[], availability[]
 * @param {object} query - search/filter inputs
 * @returns {{ score: number, breakdown: Record<string, number> }}
 */
export function scoreProvider(provider, query = {}) {
  const breakdown = {
    category: scoreCategory(provider, query),
    location: scoreLocation(provider, query),
    availability: scoreAvailability(provider, query),
    rating: scoreRating(provider),
    price: scorePrice(provider, query),
  };

  const weighted =
    breakdown.category * MATCH_WEIGHTS.category +
    breakdown.location * MATCH_WEIGHTS.location +
    breakdown.availability * MATCH_WEIGHTS.availability +
    breakdown.rating * MATCH_WEIGHTS.rating +
    breakdown.price * MATCH_WEIGHTS.price;

  return {
    score: Math.round(clamp01(weighted) * 100),
    breakdown: {
      category: Math.round(breakdown.category * 100),
      location: Math.round(breakdown.location * 100),
      availability: Math.round(breakdown.availability * 100),
      rating: Math.round(breakdown.rating * 100),
      price: Math.round(breakdown.price * 100),
    },
  };
}

function scoreCategory(provider, query) {
  const services = provider.services || [];
  if (!services.length) return 0;

  if (query.categoryId) {
    return services.some((s) => s.categoryId === query.categoryId && s.isActive !== false)
      ? 1
      : 0;
  }

  if (query.categorySlug) {
    const slug = normalize(query.categorySlug);
    return services.some(
      (s) =>
        s.isActive !== false &&
        (normalize(s.category?.slug) === slug || normalize(s.category?.name) === slug)
    )
      ? 1
      : 0;
  }

  const q = normalize(query.q || query.service || query.category);
  if (!q) return 0.6; // no category intent — mild neutral

  const hit = services.some((s) => {
    if (s.isActive === false) return false;
    const hay = [
      s.name,
      s.description,
      s.category?.name,
      s.category?.slug,
    ]
      .map(normalize)
      .join(' ');
    return hay.includes(q);
  });

  return hit ? 1 : 0.15;
}

function scoreLocation(provider, query) {
  const city = normalize(query.city);
  const area = normalize(query.area);
  const province = normalize(query.province);

  if (!city && !area && !province) return 0.5;

  let score = 0;
  let parts = 0;

  if (province) {
    parts += 1;
    if (normalize(provider.province) === province) score += 1;
  }
  if (city) {
    parts += 1;
    if (normalize(provider.city) === city) score += 1;
    else if (normalize(provider.city).includes(city) || city.includes(normalize(provider.city))) {
      score += 0.5;
    }
  }
  if (area) {
    parts += 1;
    if (normalize(provider.area) === area) score += 1;
    else if (
      normalize(provider.area || '').includes(area) ||
      area.includes(normalize(provider.area || ''))
    ) {
      score += 0.5;
    }
  }

  return parts ? clamp01(score / parts) : 0.5;
}

function scoreAvailability(provider, query) {
  const slots = provider.availability || [];
  const hasSchedule = slots.some((a) => a.isActive !== false);

  // Full availability slot logic arrives in Phase 4.
  // For now: scheduled providers score higher; "available today" prefers those with a schedule.
  if (query.availableToday) {
    return hasSchedule ? 1 : 0.2;
  }

  return hasSchedule ? 0.85 : 0.45;
}

function scoreRating(provider) {
  const rating = Number(provider.averageRating) || 0;
  const count = Number(provider.reviewCount) || 0;
  const base = clamp01(rating / 5);
  // Slight boost once there are a few reviews
  const confidence = count >= 10 ? 1 : count >= 3 ? 0.9 : count > 0 ? 0.75 : 0.55;
  return clamp01(base * confidence + (count === 0 ? 0.15 : 0));
}

function scorePrice(provider, query) {
  const services = (provider.services || []).filter((s) => s.isActive !== false);
  if (!services.length) return 0.4;

  const prices = services.map((s) => Number(s.price)).filter((n) => !Number.isNaN(n));
  if (!prices.length) return 0.4;

  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const minFilter = query.minPrice != null ? Number(query.minPrice) : null;
  const maxFilter = query.maxPrice != null ? Number(query.maxPrice) : null;

  if (minFilter == null && maxFilter == null) {
    // Prefer more affordable starting prices within a soft NPR band
    if (minPrice <= 500) return 1;
    if (minPrice <= 1500) return 0.85;
    if (minPrice <= 3000) return 0.7;
    if (minPrice <= 6000) return 0.5;
    return 0.35;
  }

  const overlaps =
    (minFilter == null || maxPrice >= minFilter) &&
    (maxFilter == null || minPrice <= maxFilter);

  if (!overlaps) return 0.05;

  // Closer starting price to the middle of the requested range scores higher
  if (minFilter != null && maxFilter != null) {
    const mid = (minFilter + maxFilter) / 2;
    const dist = Math.abs(minPrice - mid);
    const span = Math.max(maxFilter - minFilter, 1);
    return clamp01(1 - dist / span);
  }

  return 0.9;
}

export function sortByMatchScore(providers, query) {
  return providers
    .map((provider) => {
      const { score, breakdown } = scoreProvider(provider, query);
      return { ...provider, matchScore: score, matchBreakdown: breakdown };
    })
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      if (b.averageRating !== a.averageRating) return b.averageRating - a.averageRating;
      return b.completedJobs - a.completedJobs;
    });
}
