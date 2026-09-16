import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, AlertCircle, CheckCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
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
  const [selectedService, setSelectedService] = useState(stateData.serviceId ? null : null);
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
        state: { successMessage: 'Booking request placed successfully!' },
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
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (error && !provider) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <Link to="/marketplace" className="text-brand hover:underline font-medium">
          ← Return to Marketplace
        </Link>
      </div>
    );
  }

  const services = provider?.services || [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to={`/providers/${providerId}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Provider Profile
      </Link>

      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Complete Your Booking</h1>
      <p className="mt-1 text-sm text-muted">
        Review service details, select a slot, and send your request to{' '}
        <span className="font-semibold text-ink">{provider?.businessName}</span>.
      </p>

      {error && (
        <div className="mt-6 flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Booking details & slot picker */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Select Service */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink mb-4 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-brand text-xs font-bold">1</span>
              Select Service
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
                      className={`flex items-start justify-between p-4 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-brand bg-brand/5 ring-1 ring-brand'
                          : 'border-border hover:bg-surface'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="service"
                          value={service.id}
                          checked={isSelected}
                          onChange={handleServiceChange}
                          className="mt-1 h-4 w-4 text-brand focus:ring-brand"
                        />
                        <div>
                          <p className="font-medium text-ink">{service.name}</p>
                          {service.description && (
                            <p className="text-xs text-muted mt-0.5">{service.description}</p>
                          )}
                          {service.duration && (
                            <p className="text-xs text-muted mt-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" /> ~{service.duration} mins
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-semibold text-ink text-sm shrink-0">
                        {formatPrice(service.price, service.pricingType)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 2: Date & Slot Picker */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink mb-4 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-brand text-xs font-bold">2</span>
              Choose Appointment Slot
            </h2>

            {selectedService ? (
              <SlotPicker
                providerId={providerId}
                selectedSlot={selectedSlot}
                onSelectSlot={(slot) => {
                  setSelectedSlot(slot);
                  setError('');
                }}
              />
            ) : (
              <p className="text-sm text-muted">Please select a service first to view schedule.</p>
            )}
          </div>

          {/* Step 3: Service Address & Notes */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-brand text-xs font-bold">3</span>
              Location & Details
            </h2>

            <div>
              <label className="block text-sm font-medium text-ink mb-1 flex items-center gap-1">
                <MapPin className="h-4 w-4 text-muted" /> Service Address / Location
              </label>
              <input
                type="text"
                value={serviceLocation}
                onChange={(e) => setServiceLocation(e.target.value)}
                placeholder="House No., Street Name, Neighborhood, City"
                className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Special Instructions or Note to Provider (Optional)
              </label>
              <textarea
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                rows={3}
                placeholder="Describe any specific requirements, tools needed, or landmarks..."
                className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </div>
          </div>
        </div>

        {/* Right column: Summary card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-border bg-card p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-semibold text-ink pb-3 border-b border-border">Booking Summary</h3>

            {/* Provider info */}
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-brand/10 flex items-center justify-center font-bold text-brand text-lg shrink-0">
                {provider?.businessName?.[0] || 'P'}
              </div>
              <div>
                <p className="font-semibold text-ink">{provider?.businessName}</p>
                <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5" /> {provider?.city}, {provider?.province}
                </p>
              </div>
            </div>

            {/* Selected details */}
            <div className="space-y-3 text-sm bg-surface p-4 rounded-lg border border-border">
              <div className="flex justify-between">
                <span className="text-muted">Selected Service:</span>
                <span className="font-medium text-ink text-right">{selectedService?.name || 'None'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Date:</span>
                <span className="font-medium text-ink">
                  {selectedSlot ? selectedSlot.date : 'Not selected'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Time Slot:</span>
                <span className="font-medium text-ink">
                  {selectedSlot ? `${selectedSlot.startTime} - ${selectedSlot.endTime}` : 'Not selected'}
                </span>
              </div>
            </div>

            {/* Price calculation */}
            <div className="space-y-2 pt-2 border-t border-border text-sm">
              <div className="flex justify-between text-muted">
                <span>Service Fee</span>
                <span>{selectedService ? formatPrice(selectedService.price, selectedService.pricingType) : 'Rs. 0'}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Platform Fee</span>
                <span className="text-emerald-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between font-bold text-base text-ink pt-2 border-t border-border">
                <span>Total Payable</span>
                <span className="text-brand">
                  {selectedService ? formatPrice(selectedService.price, selectedService.pricingType) : 'Rs. 0'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted bg-blue-50/50 p-3 rounded-md border border-blue-100">
              <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
              <span>No immediate payment required. Pay direct to provider upon service delivery.</span>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedService || !selectedSlot}
              className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand/90 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Submitting Request...
                </>
              ) : (
                'Confirm & Send Request'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
