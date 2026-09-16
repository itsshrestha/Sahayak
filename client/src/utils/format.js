export function formatPrice(amount, pricingType = 'STARTING_FROM') {
  const n = Number(amount);
  if (Number.isNaN(n)) return 'Price on request';
  const formatted = new Intl.NumberFormat('en-NP', {
    style: 'currency',
    currency: 'NPR',
    maximumFractionDigits: 0,
  }).format(n);

  if (pricingType === 'HOURLY') return `${formatted}/hr`;
  if (pricingType === 'FIXED') return formatted;
  if (pricingType === 'NEGOTIABLE') return `Negotiable · from ${formatted}`;
  return `Starting from ${formatted}`;
}

export function formatRating(rating) {
  return Number(rating || 0).toFixed(1);
}
