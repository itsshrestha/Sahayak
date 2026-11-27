import { Link } from 'react-router-dom';
import { Star, BadgeCheck, MapPin, Clock, ArrowRight } from 'lucide-react';
import { formatPrice, formatRating } from '../utils/format';

export default function ProviderCard({ provider }) {
  const initials = (provider.businessName || '?').slice(0, 2).toUpperCase();
  const isVerified = provider.isVerified || provider.verificationStatus === 'APPROVED';
  const rating = formatRating(provider.averageRating);
  const city = [provider.city, provider.province].filter(Boolean).join(', ');
  const category = provider.primaryCategory?.name || provider.categories?.[0]?.name || 'Service provider';

  return (
    <article className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 card-rest transition-colors duration-150 hover:border-border-strong">
      <div className="flex items-start gap-3">
        {/* Monogram */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface font-mono text-xs font-medium text-ink">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-ink leading-snug truncate">
              {provider.businessName}
            </h3>
            {isVerified && (
              <span className="shrink-0 inline-flex items-center gap-1 rounded-md border border-brand/25 bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-dark">
                <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                Verified
              </span>
            )}
          </div>

          <p className="mt-0.5 text-xs text-muted truncate">{category}</p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            {/* Rating */}
            <span className="inline-flex items-center gap-1 text-ink tabular-nums">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" strokeWidth={1.5} />
              <span className="font-medium">{rating}</span>
              <span className="text-muted">({provider.reviewCount || 0})</span>
            </span>

            {/* City */}
            {city && (
              <span className="inline-flex items-center gap-1 text-muted">
                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{city}</span>
              </span>
            )}

            {/* Experience */}
            {provider.yearsOfExperience > 0 && (
              <span className="inline-flex items-center gap-1 text-muted tabular-nums">
                <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{provider.yearsOfExperience}y exp</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {provider.description && (
        <p className="mt-3 text-xs text-ink-secondary line-clamp-2 leading-relaxed">
          {provider.description}
        </p>
      )}

      {/* Price + CTA */}
      <div className="mt-auto pt-4 flex items-center justify-between gap-3">
        {provider.startingFrom != null ? (
          <div>
            <p className="text-xs text-muted">Starting from</p>
            <p className="text-sm font-mono font-medium text-ink tabular-nums">
              {formatPrice(provider.startingFrom)}
            </p>
          </div>
        ) : (
          <span />
        )}

        <Link
          to={`/providers/${provider.id}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink hover:border-brand hover:bg-brand hover:text-[#fdfbf7] transition-colors duration-150"
        >
          <span>View profile</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      </div>

      {/* Match score */}
      {provider.matchScore != null && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-sm bg-surface overflow-hidden">
              <div
                className="h-full bg-brand transition-[width] duration-200"
                style={{ width: `${Math.min(100, provider.matchScore)}%` }}
              />
            </div>
            <span className="text-xs font-mono tabular-nums text-muted">
              Match {provider.matchScore}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}
