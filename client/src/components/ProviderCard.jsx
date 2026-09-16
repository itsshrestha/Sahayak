import { Link } from 'react-router-dom';
import { Star, BadgeCheck, MapPin, Clock, ArrowRight } from 'lucide-react';
import { formatPrice, formatRating } from '../utils/format';

export default function ProviderCard({ provider }) {
  const initials = (provider.businessName || '?').slice(0, 2).toUpperCase();

  // Seed consistent avatar gradient from businessName
  const gradients = [
    'from-teal-500 to-emerald-600',
    'from-violet-500 to-purple-600',
    'from-amber-500 to-orange-600',
    'from-sky-500 to-blue-600',
    'from-rose-500 to-pink-600',
  ];
  const gradientIndex = (provider.businessName || '').charCodeAt(0) % gradients.length;
  const gradient = gradients[gradientIndex];

  const isVerified = provider.isVerified || provider.verificationStatus === 'APPROVED';
  const rating = formatRating(provider.averageRating);
  const city = [provider.city, provider.province].filter(Boolean).join(', ');
  const category = provider.primaryCategory?.name || provider.categories?.[0]?.name || 'Service Provider';

  return (
    <article className="group flex h-full flex-col rounded-xl border border-border bg-white p-5 transition-all card-shadow hover:card-shadow-hover hover:-translate-y-0.5">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-sm font-bold text-white shadow-sm`}>
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-ink leading-snug truncate">{provider.businessName}</h3>
            {isVerified && (
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700">
                <BadgeCheck className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>

          <p className="mt-0.5 text-xs text-muted truncate">{category}</p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            {/* Rating */}
            <span className="inline-flex items-center gap-1 text-xs text-ink">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold">{rating}</span>
              <span className="text-muted">({provider.reviewCount || 0})</span>
            </span>

            {/* City */}
            {city && (
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <MapPin className="h-3 w-3" />
                {city}
              </span>
            )}

            {/* Experience */}
            {provider.yearsOfExperience > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <Clock className="h-3 w-3" />
                {provider.yearsOfExperience}y exp.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {provider.description && (
        <p className="mt-3 text-xs text-muted line-clamp-2 leading-relaxed">
          {provider.description}
        </p>
      )}

      {/* Price + CTA */}
      <div className="mt-auto pt-4 flex items-center justify-between">
        {provider.startingFrom != null ? (
          <div>
            <p className="text-[10px] text-muted uppercase tracking-wide">Starting from</p>
            <p className="text-sm font-bold text-ink">{formatPrice(provider.startingFrom)}</p>
          </div>
        ) : (
          <span />
        )}

        <Link
          to={`/providers/${provider.id}`}
          className="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-brand border border-border hover:bg-brand hover:text-white hover:border-brand transition-all group-hover:border-brand"
        >
          View Profile
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Match score badge */}
      {provider.matchScore != null && (
        <div className="mt-2 pt-2 border-t border-border">
          <div className="flex items-center gap-1.5">
            <div className="h-1.5 flex-1 rounded-full bg-border overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-brand transition-all"
                style={{ width: `${Math.min(100, provider.matchScore)}%` }}
              />
            </div>
            <span className="text-[10px] text-muted font-medium">Match {provider.matchScore}</span>
          </div>
        </div>
      )}
    </article>
  );
}
