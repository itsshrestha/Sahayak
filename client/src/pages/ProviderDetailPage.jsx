import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { BadgeCheck, MapPin, Star, Clock, Heart, MessageSquare } from 'lucide-react';
import { getProvider } from '../api/providerApi';
import { getProviderReviews } from '../api/reviewApi';
import { checkFavoriteStatus, toggleFavorite } from '../api/favoriteApi';
import { formatPrice, formatRating } from '../utils/format';
import EmptyState from '../components/EmptyState';
import SlotPicker from '../components/SlotPicker';
import { useAuth } from '../contexts/AuthContext';

export default function ProviderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getProvider(id),
      getProviderReviews(id).catch(() => ({ data: [] })),
      user
        ? checkFavoriteStatus(id).catch(() => ({ isFavorite: false }))
        : Promise.resolve({ isFavorite: false }),
    ])
      .then(([resProv, resRev, resFav]) => {
        const p = resProv.data;
        setProvider(p);
        setReviews(resRev.data || []);
        setIsFavorite(resFav.isFavorite);

        const first = (p.services || []).filter((s) => s.isActive)[0];
        if (first) setSelectedService(first);
      })
      .catch(() => setError("We couldn't load this provider."))
      .finally(() => setLoading(false));
  }, [id, user]);

  async function handleToggleFav() {
    if (!user) {
      navigate('/login');
      return;
    }
    setTogglingFav(true);
    try {
      const res = await toggleFavorite({ providerId: id });
      setIsFavorite(res.isFavorite);
    } catch (err) {
      alert(err.message || 'Failed to update favorite.');
    } finally {
      setTogglingFav(false);
    }
  }

  function handleBook() {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedSlot) return;
    navigate(`/book/${id}`, {
      state: {
        providerId: id,
        serviceId: selectedService?.id,
        slot: selectedSlot,
      },
    });
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <EmptyState
          title="Provider not found"
          description={error || 'This profile may have been removed.'}
          action={
            <Link to="/providers" className="text-sm font-medium text-brand hover:underline">
              Browse providers
            </Link>
          }
        />
      </div>
    );
  }

  const activeServices = (provider.services || []).filter((s) => s.isActive);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      {/* Breadcrumb + header */}
      <div className="flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">
            <Link to="/providers" className="hover:text-ink transition-colors duration-150">
              Providers
            </Link>{' '}
            / <span className="text-ink-secondary">{provider.businessName}</span>
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl sm:text-3xl font-medium text-ink">
              {provider.businessName}
            </h1>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    navigate('/login');
                    return;
                  }
                  navigate('/messages', { state: { providerId: id } });
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-brand/25 bg-brand-soft px-3 text-xs font-medium text-brand-dark hover:bg-brand hover:text-[#fdfbf7] transition-colors duration-150"
              >
                <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
                <span>Message provider</span>
              </button>

              <button
                type="button"
                disabled={togglingFav}
                onClick={handleToggleFav}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ${isFavorite
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-border-strong bg-card text-ink-secondary hover:text-ink hover:bg-surface'
                  }`}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-red-600 text-red-600' : ''}`}
                  strokeWidth={1.5}
                />
                <span>{isFavorite ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-muted" strokeWidth={1.5} aria-hidden />
              {[provider.area, provider.city, provider.province].filter(Boolean).join(', ')}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" strokeWidth={1.5} aria-hidden />
              <span className="font-mono font-medium text-ink">
                {formatRating(provider.rating)}
              </span>
              <span className="text-muted">
                · {provider.totalReviews || reviews.length} reviews
              </span>
            </span>
            <span className="font-mono text-xs tabular-nums text-muted">
              {provider.completedJobs || 0} completed jobs
            </span>
            {provider.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-md border border-brand/25 bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-dark">
                <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
                Verified provider
              </span>
            )}
          </div>

          {provider.description && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary">
              {provider.description}
            </p>
          )}
          {provider.yearsOfExperience > 0 && (
            <p className="mt-2 font-mono text-xs tabular-nums text-muted">
              {provider.yearsOfExperience} years of experience
            </p>
          )}
        </div>

        {/* Booking sidebar — desktop */}
        <div className="hidden shrink-0 lg:block lg:w-72">
          <BookingCard
            provider={provider}
            activeServices={activeServices}
            selectedService={selectedService}
            onServiceChange={setSelectedService}
            selectedSlot={selectedSlot}
            onSlotSelect={setSelectedSlot}
            onBook={handleBook}
            user={user}
          />
        </div>
      </div>

      {/* Body */}
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_280px]">
        <div>
          <h2 className="text-lg font-medium text-ink">Services</h2>
          {activeServices.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No services listed yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {activeServices.map((service) => (
                <li
                  key={service.id}
                  className={`flex cursor-pointer flex-col gap-2 px-4 py-4 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between ${selectedService?.id === service.id
                    ? 'bg-brand-soft/60'
                    : 'hover:bg-surface/60'
                    }`}
                  onClick={() => {
                    setSelectedService(service);
                    setSelectedSlot(null);
                  }}
                  role="option"
                  aria-selected={selectedService?.id === service.id}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setSelectedService(service);
                      setSelectedSlot(null);
                    }
                  }}
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{service.name}</p>
                    <p className="text-xs text-muted mt-0.5 tabular-nums">
                      {service.category?.name}
                      {service.duration ? ` · ~${service.duration} min` : ''}
                    </p>
                    {service.description && (
                      <p className="mt-1 text-xs text-ink-secondary">{service.description}</p>
                    )}
                  </div>
                  <p className="shrink-0 font-mono text-sm font-medium tabular-nums text-ink">
                    {formatPrice(service.price, service.pricingType)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {/* Reviews */}
          <h2 className="mt-10 text-lg font-medium text-ink">Customer reviews</h2>
          {reviews.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No reviews yet for this provider.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {reviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded-xl border border-border bg-card p-5 card-rest"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface font-mono text-xs font-medium text-ink">
                        {review.customer?.name?.[0] || 'C'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {review.customer?.name || 'Verified customer'}
                        </p>
                        {review.booking?.service?.name && (
                          <p className="text-xs text-muted">
                            {review.booking.service.name}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-amber-800">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" strokeWidth={1.5} aria-hidden />
                      {review.rating} / 5
                    </span>
                  </div>
                  {review.comment && (
                    <p className="mt-3 rounded-lg border border-border bg-surface p-3 text-sm text-ink-secondary leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                  <p className="mt-2 font-mono text-xs tabular-nums text-muted text-right">
                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: weekly hours */}
        <aside>
          <h2 className="text-lg font-medium text-ink">Weekly hours</h2>
          {(provider.availability || []).length === 0 ? (
            <p className="mt-3 text-sm text-muted">Schedule not published yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card px-4 text-sm text-ink-secondary">
              {provider.availability.map((slot) => (
                <li key={slot.id} className="flex justify-between py-2.5">
                  <span className="capitalize">{slot.dayOfWeek.toLowerCase()}</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-ink">
                    <Clock className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} aria-hidden />
                    {slot.startTime}–{slot.endTime}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      {/* Mobile booking card */}
      <div className="mt-10 lg:hidden">
        <BookingCard
          provider={provider}
          activeServices={activeServices}
          selectedService={selectedService}
          onServiceChange={setSelectedService}
          selectedSlot={selectedSlot}
          onSlotSelect={setSelectedSlot}
          onBook={handleBook}
          user={user}
        />
      </div>
    </section>
  );
}

function BookingCard({
  provider,
  activeServices,
  selectedService,
  onServiceChange,
  selectedSlot,
  onSlotSelect,
  onBook,
  user,
}) {
  const startingFrom = selectedService?.price ?? provider.startingFrom;
  const pricingType = selectedService?.pricingType ?? 'STARTING_FROM';

  return (
    <div className="rounded-xl border border-border-strong bg-card p-5 card-rest">
      <div className="mb-4 border-b border-border pb-4">
        <p className="text-xs text-muted">Starting from</p>
        <p className="mt-0.5 font-mono text-xl font-medium tabular-nums text-ink">
          {startingFrom != null ? formatPrice(startingFrom, pricingType) : 'Price on request'}
        </p>
      </div>

      {activeServices.length > 1 && (
        <div className="mb-4">
          <label htmlFor="service-select" className="mb-1.5 block text-xs font-medium text-ink">
            Select a service
          </label>
          <select
            id="service-select"
            value={selectedService?.id || ''}
            onChange={(e) => {
              const svc = activeServices.find((s) => s.id === e.target.value);
              onServiceChange(svc || null);
              onSlotSelect(null);
            }}
            className="h-9 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="" disabled>
              Choose a service
            </option>
            {activeServices.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {activeServices.length > 0 && (
        <div className="mb-4">
          <p className="mb-2 text-xs font-medium text-ink">Choose a time slot</p>
          <SlotPicker
            providerId={provider.id}
            serviceId={selectedService?.id}
            duration={selectedService?.duration || 60}
            onSlotSelect={onSlotSelect}
            selectedSlot={selectedSlot}
          />
        </div>
      )}

      {user ? (
        <button
          id="book-now-btn"
          type="button"
          onClick={onBook}
          disabled={!selectedSlot}
          className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150"
        >
          {selectedSlot ? 'Book this slot' : 'Select a slot to book'}
        </button>
      ) : (
        <Link
          to="/login"
          className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
        >
          Sign in to book
        </Link>
      )}

      {!user && (
        <p className="mt-2.5 text-center text-xs text-muted">
          New here?{' '}
          <Link to="/register" className="text-brand hover:underline font-medium">
            Create an account
          </Link>
        </p>
      )}
    </div>
  );
}
