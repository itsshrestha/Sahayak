import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { Clock, MapPin, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { getProvider } from '../api/providerApi';
import { createBooking } from '../api/bookingApi';
import { formatPrice } from '../utils/format';
import SlotPicker from '../components/SlotPicker';

export default function BookingCheckoutPage() {
  const { providerId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const stateData = location.state || {};
  const [provider, setProvider] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(stateData.slot || null);

  const [serviceId, setServiceId] = useState(stateData.serviceId || '');
  const [customerNote, setCustomerNote] = useState('');
  const [serviceLocation, setServiceLocation] = useState('');

  const [loadingProvider, setLoadingProvider] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getProvider(providerId)
      .then((res) => {
        const p = res.data;
        setProvider(p);
        const defaultLoc = [p.address, p.area, p.city].filter(Boolean).join(', ');
        setServiceLocation(defaultLoc);

        if (stateData.serviceId) {
          const match = p.services?.find((s) => s.id === stateData.serviceId);
          if (match) setSelectedService(match);
        } else if (p.services?.length > 0) {
          setSelectedService(p.services[0]);
          setServiceId(p.services[0].id);
        }
      })
      .catch(() => setError('Failed to load provider details.'))
      .finally(() => setLoadingProvider(false));
  }, [providerId, stateData.serviceId]);

  function handleServiceChange(e) {
    const sId = e.target.value;
    setServiceId(sId);
    const match = provider?.services?.find((s) => s.id === sId);
    setSelectedService(match || null);
    setSelectedSlot(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedService) {
      setError('Please select a service.');
      return;
    }
    if (!selectedSlot) {
      setError('Please select an available date and time slot.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const booking = await createBooking({
        providerId,
        serviceId: selectedService.id,
        bookingDate: selectedSlot.date,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        customerNote,
        location: serviceLocation,
      });

      navigate(`/bookings/${booking.id}`, {
        state: { successMessage: 'Booking request placed.' },
      });
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to submit booking.';
      setError(errMsg);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingProvider) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (error && !provider) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-red-700 mb-4">{error}</p>
        <Link to="/services" className="text-brand hover:underline font-medium text-sm">
          Return to marketplace
        </Link>
      </div>
    );
  }

  const services = provider?.services || [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <Link
        to={`/providers/${providerId}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink mb-6 transition-colors duration-150"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        <span>Back to provider profile</span>
      </Link>

      <h1 className="text-2xl sm:text-3xl font-medium text-ink">Complete your booking</h1>
      <p className="mt-1.5 text-sm text-muted">
        Review service details, select a slot, and send your request to{' '}
        <span className="font-medium text-ink">{provider?.businessName}</span>.
      </p>

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" strokeWidth={1.5} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Select Service */}
          <div className="rounded-xl border border-border bg-card p-6 card-rest">
            <h2 className="text-base font-medium text-ink mb-4 flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-soft text-brand-dark font-mono text-xs font-medium">
                1
              </span>
              <span>Select service</span>
            </h2>

            {services.length === 0 ? (
              <p className="text-sm text-muted">No active services offered right now.</p>
            ) : (
              <div className="space-y-3">
                {services.map((service) => {
                  const isSelected = selectedService?.id === service.id;
                  return (
                    <label
                      key={service.id}
                      className={`flex items-start justify-between gap-3 p-4 rounded-lg border cursor-pointer transition-colors duration-150 ${
                        isSelected
                          ? 'border-brand bg-brand-soft/60'
                          : 'border-border bg-card hover:bg-surface'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="service"
                          value={service.id}
                          checked={isSelected}
                          onChange={handleServiceChange}
                          className="mt-1 h-4 w-4 accent-brand"
                        />
                        <div>
                          <p className="font-medium text-sm text-ink">{service.name}</p>
                          {service.description && (
                            <p className="text-xs text-ink-secondary mt-0.5">{service.description}</p>
                          )}
                          {service.duration && (
                            <p className="text-xs text-muted mt-1 flex items-center gap-1 font-mono tabular-nums">
                              <Clock className="h-3.5 w-3.5" strokeWidth={1.5} /> ~{service.duration} mins
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-mono font-medium tabular-nums text-ink text-sm shrink-0">
                        {formatPrice(service.price, service.pricingType)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 2: Date & Slot Picker */}
          <div className="rounded-xl border border-border bg-card p-6 card-rest">
            <h2 className="text-base font-medium text-ink mb-4 flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-soft text-brand-dark font-mono text-xs font-medium">
                2
              </span>
              <span>Choose appointment slot</span>
            </h2>

            {selectedService ? (
              <SlotPicker
                providerId={providerId}
                serviceId={selectedService.id}
                duration={selectedService.duration || 60}
                selectedSlot={selectedSlot}
                onSlotSelect={(slot) => {
                  setSelectedSlot(slot);
                  setError('');
                }}
              />
            ) : (
              <p className="text-sm text-muted">Select a service first to view the schedule.</p>
            )}
          </div>

          {/* Step 3: Service Address & Notes */}
          <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
            <h2 className="text-base font-medium text-ink flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-soft text-brand-dark font-mono text-xs font-medium">
                3
              </span>
              <span>Location &amp; details</span>
            </h2>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                <span>Service address</span>
              </label>
              <input
                type="text"
                value={serviceLocation}
                onChange={(e) => setServiceLocation(e.target.value)}
                placeholder="House number, street, neighborhood, city"
                className="h-10 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">
                Note to provider (optional)
              </label>
              <textarea
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                rows={3}
                placeholder="Describe any specific requirements or landmarks"
                className="w-full rounded-lg border border-border-strong bg-card p-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 rounded-xl border border-border-strong bg-card p-6 card-rest space-y-5">
            <h3 className="text-base font-medium text-ink pb-3 border-b border-border">
              Booking summary
            </h3>

            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-lg border border-border bg-surface flex items-center justify-center font-mono font-medium text-ink text-sm shrink-0">
                {(provider?.businessName || 'P').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-ink text-sm">{provider?.businessName}</p>
                <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {provider?.city}, {provider?.province}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm bg-surface p-4 rounded-lg border border-border">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Service</span>
                <span className="font-medium text-ink text-right">
                  {selectedService?.name || 'None'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Date</span>
                <span className="font-mono font-medium tabular-nums text-ink">
                  {selectedSlot ? selectedSlot.date : 'Not selected'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Time slot</span>
                <span className="font-mono font-medium tabular-nums text-ink">
                  {selectedSlot ? `${selectedSlot.startTime}–${selectedSlot.endTime}` : 'Not selected'}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-border text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Service fee</span>
                <span className="font-mono tabular-nums">
                  {selectedService
                    ? formatPrice(selectedService.price, selectedService.pricingType)
                    : 'Rs. 0'}
                </span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Platform fee</span>
                <span className="font-mono tabular-nums text-brand-dark font-medium">Rs. 0</span>
              </div>
              <div className="flex justify-between font-medium text-base text-ink pt-2 border-t border-border">
                <span>Total payable</span>
                <span className="font-mono tabular-nums text-brand">
                  {selectedService
                    ? formatPrice(selectedService.price, selectedService.pricingType)
                    : 'Rs. 0'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-ink-secondary bg-surface p-3 rounded-lg border border-border">
              <ShieldCheck className="h-4 w-4 text-brand shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>No upfront payment required. Pay the provider directly after service delivery.</span>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedService || !selectedSlot}
              className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-50 transition-colors duration-150 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#fdfbf7] border-t-transparent" />
                  <span>Submitting request…</span>
                </>
              ) : (
                'Confirm and send request'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
