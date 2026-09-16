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
      user ? checkFavoriteStatus(id).catch(() => ({ isFavorite: false })) : Promise.resolve({ isFavorite: false }),
    ])
      .then(([resProv, resRev, resFav]) => {
        const p = resProv.data;
        setProvider(p);
        setReviews(resRev.data || []);
        setIsFavorite(resFav.isFavorite);

        // Pre-select the first active service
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
    // Phase 5: navigate to booking page with state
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
    <section className="mx-auto max-w-6xl px-4 py-10">
      {/* Breadcrumb + header */}
      <div className="flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm text-muted">
            <Link to="/providers" className="hover:text-ink">
              Providers
            </Link>{' '}
            / {provider.businessName}
          </p>
          <div className="flex items-center justify-between gap-4">
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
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
                className="flex items-center gap-1.5 rounded-lg border border-brand bg-brand/5 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand/10 transition-all"
              >
                <MessageSquare className="h-4 w-4" />
                Message Provider
              </button>

              <button
                type="button"
                disabled={togglingFav}
                onClick={handleToggleFav}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                  isFavorite
                    ? 'border-red-200 bg-red-50 text-red-600'
                    : 'border-border bg-card text-muted hover:text-ink hover:bg-surface'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                {isFavorite ? 'Saved to Favorites' : 'Save Favorite'}
              </button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" aria-hidden />
              {[provider.area, provider.city, provider.province].filter(Boolean).join(', ')}
            </span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden />
              {formatRating(provider.rating)} · {provider.totalReviews || reviews.length} reviews
            </span>
            <span>{provider.completedJobs || 0} completed jobs</span>
            {provider.isVerified && (
              <span className="inline-flex items-center gap-1 text-brand">
                <BadgeCheck className="h-4 w-4" aria-hidden />
                Verified Provider
              </span>
            )}
          </div>
          {provider.description && (
            <p className="mt-4 max-w-2xl text-muted">{provider.description}</p>
          )}
          {provider.yearsOfExperience > 0 && (
            <p className="mt-2 text-sm text-muted">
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
        {/* Left: services + reviews */}
        <div>
          <h2 className="text-lg font-semibold text-ink">Services</h2>
          {activeServices.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No services listed yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border border border-border">
              {activeServices.map((service) => (
                <li
                  key={service.id}
                  className={`flex cursor-pointer flex-col gap-1 px-4 py-4 transition-colors hover:bg-surface sm:flex-row sm:items-center sm:justify-between ${
                    selectedService?.id === service.id ? 'bg-brand/5 ring-1 ring-inset ring-brand/20' : ''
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
                    <p className="font-medium text-ink">{service.name}</p>
                    <p className="text-sm text-muted">
                      {service.category?.name}
                      {service.duration ? ` · ~${service.duration} min` : ''}
                    </p>
                    {service.description && (
                      <p className="mt-1 text-sm text-muted">{service.description}</p>
                    )}
                  </div>
                  <p className="shrink-0 text-sm font-medium text-ink">
                    {formatPrice(service.price, service.pricingType)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {/* Reviews */}
          <h2 className="mt-10 text-lg font-semibold text-ink">Customer Reviews & Feedback</h2>
          {reviews.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No reviews yet for this provider.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {reviews.map((review) => (
                <li key={review.id} className="rounded-xl border border-border bg-card p-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-brand/10 text-brand font-bold text-xs flex items-center justify-center">
                        {review.customer?.name?.[0] || 'C'}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {review.customer?.name || 'Verified Customer'}
                        </p>
                        {review.booking?.service?.name && (
                          <p className="text-xs text-muted">Service: {review.booking.service.name}</p>
                        )}
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-500 bg-amber-50 px-2 py-1 rounded-md border border-amber-200">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
                      {review.rating} / 5
                    </span>
                  </div>
                  {review.comment && (
                    <p className="mt-3 text-sm text-ink/90 italic bg-surface p-3 rounded-lg border border-border">
                      "{review.comment}"
                    </p>
                  )}
                  <p className="mt-2 text-xs text-muted text-right">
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
          <h2 className="text-lg font-semibold text-ink">Weekly hours</h2>
          {(provider.availability || []).length === 0 ? (
            <p className="mt-3 text-sm text-muted">Schedule not published yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {provider.availability.map((slot) => (
                <li key={slot.id} className="flex justify-between border-b border-border py-2">
                  <span className="capitalize">{slot.dayOfWeek.toLowerCase()}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden />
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

// ── BookingCard ────────────────────────────────────────────────────────────────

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
    <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
      {/* Price */}
      <div className="mb-4 border-b border-border pb-4">
        <p className="text-xs text-muted">Starting from</p>
        <p className="mt-0.5 text-xl font-semibold text-ink">
          {startingFrom != null ? formatPrice(startingFrom, pricingType) : 'Price on request'}
        </p>
      </div>

      {/* Service selector */}
      {activeServices.length > 1 && (
        <div className="mb-4">
          <label htmlFor="service-select" className="mb-1.5 block text-xs font-medium text-muted">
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
            className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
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

      {/* Slot picker */}
      {activeServices.length > 0 && (
        <div className="mb-4">
          <p className="mb-2 text-xs font-medium text-muted">Choose a time slot</p>
          <SlotPicker
            providerId={provider.id}
            serviceId={selectedService?.id}
            duration={selectedService?.duration || 60}
            onSlotSelect={onSlotSelect}
            selectedSlot={selectedSlot}
          />
        </div>
      )}

      {/* Book button */}
      {user ? (
        <button
          id="book-now-btn"
          type="button"
          onClick={onBook}
          disabled={!selectedSlot}
          className="mt-2 inline-flex w-full items-center justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {selectedSlot ? 'Book this slot' : 'Select a slot to book'}
        </button>
      ) : (
        <Link
          to="/login"
          className="mt-2 inline-flex w-full items-center justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Sign in to book
        </Link>
      )}

      {!user && (
        <p className="mt-2 text-center text-xs text-muted">
          New here?{' '}
          <Link to="/register" className="text-brand hover:underline">
            Create an account
          </Link>
        </p>
      )}
    </div>
  );
}
