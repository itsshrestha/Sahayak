import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyProviderProfile, createProviderProfile } from '../../api/providerApi';
import { getCategories } from '../../api/categoryApi';
import { createService, updateService, deleteService } from '../../api/serviceApi';
import { formatPrice } from '../../utils/format';
import { useAuth } from '../../contexts/AuthContext';
import { Edit2, Trash2, Plus, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

const emptyProfile = {
  businessName: '',
  description: '',
  phone: '',
  email: '',
  province: 'Bagmati',
  city: 'Kathmandu',
  area: '',
  yearsOfExperience: 1,
};

export default function ProviderServicesPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [profileForm, setProfileForm] = useState({
    ...emptyProfile,
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [serviceForm, setServiceForm] = useState({
    categoryId: '',
    name: '',
    description: '',
    price: '',
    pricingType: 'STARTING_FROM',
    duration: '',
  });

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [editForm, setEditForm] = useState({
    categoryId: '',
    name: '',
    description: '',
    price: '',
    pricingType: 'STARTING_FROM',
    duration: '',
    isActive: true,
  });
  const [submittingEdit, setSubmittingEdit] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [catRes, profileRes] = await Promise.all([
        getCategories(),
        getMyProviderProfile().catch((err) => {
          if (err.response?.status === 404) return null;
          throw err;
        }),
      ]);
      setCategories(catRes.data || []);
      if (profileRes?.data) {
        setProfile(profileRes.data);
      } else {
        setProfile(null);
      }
    } catch {
      setError('Could not load provider data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreateProfile(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await createProviderProfile({
        ...profileForm,
        yearsOfExperience: Number(profileForm.yearsOfExperience) || 0,
      });
      setProfile(res.data);
      setMessage('Provider profile created.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create profile.');
    }
  }

  async function handleCreateService(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await createService({
        ...serviceForm,
        price: Number(serviceForm.price),
        duration: serviceForm.duration ? Number(serviceForm.duration) : null,
      });
      setServiceForm({
        categoryId: '',
        name: '',
        description: '',
        price: '',
        pricingType: 'STARTING_FROM',
        duration: '',
      });
      setMessage('Service added.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add service.');
    }
  }

  function handleOpenEditModal(svc) {
    setEditingService(svc);
    setEditForm({
      categoryId: svc.categoryId || svc.category?.id || '',
      name: svc.name || '',
      description: svc.description || '',
      price: svc.price ? String(svc.price) : '',
      pricingType: svc.pricingType || 'STARTING_FROM',
      duration: svc.duration ? String(svc.duration) : '',
      isActive: svc.isActive !== false,
    });
    setEditModalOpen(true);
  }

  async function handleSaveEditedService(e) {
    e.preventDefault();
    if (!editingService) return;
    setSubmittingEdit(true);
    setMessage('');
    setError('');

    try {
      await updateService(editingService.id, {
        categoryId: editForm.categoryId,
        name: editForm.name,
        description: editForm.description || null,
        price: Number(editForm.price),
        pricingType: editForm.pricingType,
        duration: editForm.duration ? Number(editForm.duration) : null,
        isActive: editForm.isActive,
      });
      setEditModalOpen(false);
      setMessage(`Service "${editForm.name}" updated.`);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update service.');
    } finally {
      setSubmittingEdit(false);
    }
  }

  async function handleDeactivate(id) {
    if (!confirm('Are you sure you want to deactivate this service?')) return;
    try {
      await deleteService(id);
      setMessage('Service deactivated.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not deactivate service.');
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const inputClass =
    'h-10 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none';

  if (!profile) {
    return (
      <section className="mx-auto max-w-lg py-4 space-y-4">
        <div>
          <h1 className="text-2xl font-medium text-ink">Create provider profile</h1>
          <p className="mt-1 text-sm text-muted">
            Provide your business details to start listing services for customers.
          </p>
        </div>

        {error && (
          <p className="text-xs text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">
            {error}
          </p>
        )}

        <form onSubmit={handleCreateProfile} className="space-y-4 border border-border bg-card p-6 rounded-xl card-rest">
          {[
            ['businessName', 'Business or trading name'],
            ['phone', 'Phone number'],
            ['email', 'Business email'],
            ['province', 'Province'],
            ['city', 'City or district'],
            ['area', 'Area or address'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="mb-1.5 block text-xs font-medium text-ink" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                required={key !== 'area'}
                value={profileForm[key]}
                onChange={(e) => setProfileForm((p) => ({ ...p, [key]: e.target.value }))}
                className={inputClass}
              />
            </div>
          ))}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink" htmlFor="years">
              Years of experience
            </label>
            <input
              id="years"
              type="number"
              min="0"
              value={profileForm.yearsOfExperience}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, yearsOfExperience: e.target.value }))
              }
              className={`${inputClass} font-mono tabular-nums`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink" htmlFor="description">
              Service description
            </label>
            <textarea
              id="description"
              rows={3}
              value={profileForm.description}
              onChange={(e) => setProfileForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-border-strong bg-card p-3 text-sm text-ink outline-none focus:border-brand"
            />
          </div>

          <button
            type="submit"
            className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
          >
            Create provider profile
          </button>
        </form>
      </section>
    );
  }

  const services = profile.services || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">Services &amp; rates</h1>
          <p className="mt-1 text-sm text-muted">
            {profile.businessName} · Verification:{' '}
            <span className="font-medium text-ink">{profile.verificationStatus}</span>
          </p>
        </div>

        <Link
          to="/provider/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors duration-150"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Back to dashboard</span>
        </Link>
      </div>

      {message && (
        <div className="rounded-lg bg-[#eef7f0] border border-[#bbf7d0] p-3.5 text-xs font-medium text-[#15803d] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3.5 text-xs font-medium text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Services List */}
      <div className="rounded-xl border border-border bg-card card-rest overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-surface/60 flex items-center justify-between">
          <h2 className="text-sm font-medium text-ink tabular-nums">
            Offered services ({services.length})
          </h2>
        </div>

        {services.length === 0 ? (
          <div className="p-8 text-center text-muted text-sm">
            No services listed yet. Add your first service below.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface/40 transition-colors duration-150"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink text-sm">{svc.name}</p>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-md border border-brand/20 bg-brand-soft text-brand-dark">
                      {svc.category?.name || 'Category'}
                    </span>
                    {svc.isActive === false && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-md border border-border bg-surface text-muted">
                        Inactive
                      </span>
                    )}
                  </div>
                  {svc.description && <p className="text-xs text-ink-secondary">{svc.description}</p>}
                  <p className="font-mono text-xs font-medium tabular-nums text-brand">
                    {formatPrice(svc.price, svc.pricingType)}
                    {svc.duration ? ` · ${svc.duration} mins` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(svc)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink hover:bg-surface transition-colors duration-150"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeactivate(svc.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors duration-150"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Deactivate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Service Form */}
      <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
        <h2 className="text-base font-medium text-ink flex items-center gap-2">
          <Plus className="h-4 w-4 text-brand" strokeWidth={1.5} />
          <span>Add new service</span>
        </h2>

        <form onSubmit={handleCreateService} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Category</label>
              <select
                required
                value={serviceForm.categoryId}
                onChange={(e) => setServiceForm((s) => ({ ...s, categoryId: e.target.value }))}
                className={inputClass}
              >
                <option value="">Choose service category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Service title</label>
              <input
                required
                placeholder="Electrical fault inspection"
                value={serviceForm.name}
                onChange={(e) => setServiceForm((s) => ({ ...s, name: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1.5">Description</label>
            <textarea
              placeholder="Explain what is included in this service"
              value={serviceForm.description}
              onChange={(e) => setServiceForm((s) => ({ ...s, description: e.target.value }))}
              className="w-full rounded-lg border border-border-strong bg-card p-3 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Price (NPR)</label>
              <input
                required
                type="number"
                min="1"
                placeholder="1500"
                value={serviceForm.price}
                onChange={(e) => setServiceForm((s) => ({ ...s, price: e.target.value }))}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Pricing model</label>
              <select
                value={serviceForm.pricingType}
                onChange={(e) => setServiceForm((s) => ({ ...s, pricingType: e.target.value }))}
                className={inputClass}
              >
                <option value="STARTING_FROM">Starting from</option>
                <option value="FIXED">Fixed price</option>
                <option value="HOURLY">Hourly rate</option>
                <option value="NEGOTIABLE">Negotiable</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">
                Estimated duration (mins)
              </label>
              <input
                type="number"
                min="1"
                placeholder="60"
                value={serviceForm.duration}
                onChange={(e) => setServiceForm((s) => ({ ...s, duration: e.target.value }))}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="h-10 rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
          >
            Add service listing
          </button>
        </form>
      </div>

      {/* Edit Service Modal */}
      {editModalOpen && editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <form
            onSubmit={handleSaveEditedService}
            className="w-full max-w-md rounded-xl bg-card border border-border-strong p-6 popover-shadow space-y-4"
          >
            <h3 className="text-base font-semibold text-ink">Edit service details</h3>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Service title</label>
              <input
                required
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Category</label>
              <select
                required
                value={editForm.categoryId}
                onChange={(e) => setEditForm((f) => ({ ...f, categoryId: e.target.value }))}
                className={inputClass}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Description</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full rounded-lg border border-border-strong p-3 text-sm text-ink bg-card focus:border-brand focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-ink mb-1.5">Price (NPR)</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={editForm.price}
                  onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1.5">Pricing model</label>
                <select
                  value={editForm.pricingType}
                  onChange={(e) => setEditForm((f) => ({ ...f, pricingType: e.target.value }))}
                  className={inputClass}
                >
                  <option value="STARTING_FROM">Starting from</option>
                  <option value="FIXED">Fixed</option>
                  <option value="HOURLY">Hourly</option>
                  <option value="NEGOTIABLE">Negotiable</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={editForm.isActive}
                onChange={(e) => setEditForm((f) => ({ ...f, isActive: e.target.checked }))}
                className="h-4 w-4 rounded border-border-strong accent-brand"
              />
              <span className="text-xs font-medium text-ink">
                Service is active and available for booking
              </span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="h-9 rounded-lg border border-border-strong bg-surface px-4 text-xs font-medium text-ink hover:bg-canvas transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingEdit}
                className="h-9 rounded-lg bg-brand px-4 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-60 transition-colors duration-150"
              >
                {submittingEdit ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
