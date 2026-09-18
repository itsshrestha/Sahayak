import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyProviderProfile, createProviderProfile } from '../../api/providerApi';
import { getCategories } from '../../api/categoryApi';
import { createService, updateService, deleteService } from '../../api/serviceApi';
import { formatPrice } from '../../utils/format';
import { useAuth } from '../../contexts/AuthContext';
import { Edit2, Trash2, Plus, Wrench, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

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

  // Service form state (Create & Edit)
  const [serviceForm, setServiceForm] = useState({
    categoryId: '',
    name: '',
    description: '',
    price: '',
    pricingType: 'STARTING_FROM',
    duration: '',
  });

  // Edit Modal State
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
      setMessage('Provider profile created successfully.');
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
      setMessage('Service added successfully.');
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
      setMessage(`Service "${editForm.name}" updated successfully.`);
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
    return <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted">Loading services…</div>;
  }

  if (!profile) {
    return (
      <section className="mx-auto max-w-lg px-4 py-10 space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Create Provider Profile</h1>
          <p className="mt-1 text-xs text-muted">
            Provide your business details to start listing services for customers.
          </p>
        </div>

        {error && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-md border border-red-200">{error}</p>}

        <form onSubmit={handleCreateProfile} className="space-y-3 border border-border bg-card p-5 rounded-xl">
          {[
            ['businessName', 'Business / Trading Name'],
            ['phone', 'Phone number'],
            ['email', 'Business email'],
            ['province', 'Province'],
            ['city', 'City / District'],
            ['area', 'Area / Address'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-semibold text-ink" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                required={key !== 'area'}
                value={profileForm[key]}
                onChange={(e) => setProfileForm((p) => ({ ...p, [key]: e.target.value }))}
                className="w-full rounded-lg border border-border px-3 py-2 text-xs outline-none focus:border-brand"
              />
            </div>
          ))}

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink" htmlFor="years">
              Years of Experience
            </label>
            <input
              id="years"
              type="number"
              min="0"
              value={profileForm.yearsOfExperience}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, yearsOfExperience: e.target.value }))
              }
              className="w-full rounded-lg border border-border px-3 py-2 text-xs outline-none focus:border-brand"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink" htmlFor="description">
              Service Description
            </label>
            <textarea
              id="description"
              rows={3}
              value={profileForm.description}
              onChange={(e) => setProfileForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-border px-3 py-2 text-xs outline-none focus:border-brand"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-dark transition-colors"
          >
            Create Provider Profile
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
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Wrench className="h-6 w-6 text-emerald-600" /> Manage Services & Rates
          </h1>
          <p className="mt-1 text-xs text-muted">
            {profile.businessName} · Verification status: <span className="font-bold text-ink">{profile.verificationStatus}</span>
          </p>
        </div>

        <Link
          to="/provider/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
        >
          ← Return to Dashboard
        </Link>
      </div>

      {message && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs font-bold text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" /> {error}
        </div>
      )}

      {/* Services List */}
      <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
        <div className="p-4 border-b border-border bg-surface/50 flex items-center justify-between">
          <h2 className="text-xs font-bold text-ink uppercase tracking-wider">
            Your Active Offered Services ({services.length})
          </h2>
        </div>

        {services.length === 0 ? (
          <div className="p-8 text-center text-muted text-xs">
            No services listed yet. Fill out the form below to add your first service.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {services.map((svc) => (
              <div key={svc.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface/30 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-ink text-sm">{svc.name}</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand/10 text-brand">
                      {svc.category?.name || 'Category'}
                    </span>
                    {svc.isActive === false && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        Inactive
                      </span>
                    )}
                  </div>
                  {svc.description && <p className="text-xs text-muted">{svc.description}</p>}
                  <p className="text-xs font-bold text-emerald-700">
                    {formatPrice(svc.price, svc.pricingType)} {svc.duration ? `· ${svc.duration} mins` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(svc)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-brand" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeactivate(svc.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Deactivate
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Service Form */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-ink flex items-center gap-2">
          <Plus className="h-4 w-4 text-emerald-600" /> Add New Service
        </h2>

        <form onSubmit={handleCreateService} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Select Category *</label>
              <select
                required
                value={serviceForm.categoryId}
                onChange={(e) => setServiceForm((s) => ({ ...s, categoryId: e.target.value }))}
                className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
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
              <label className="block text-xs font-semibold text-ink mb-1">Service Title *</label>
              <input
                required
                placeholder="e.g. Electrical Fault Inspection"
                value={serviceForm.name}
                onChange={(e) => setServiceForm((s) => ({ ...s, name: e.target.value }))}
                className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Service Description</label>
            <textarea
              placeholder="Explain what is included in this service..."
              value={serviceForm.description}
              onChange={(e) => setServiceForm((s) => ({ ...s, description: e.target.value }))}
              className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Price (NPR) *</label>
              <input
                required
                type="number"
                min="1"
                placeholder="e.g. 1500"
                value={serviceForm.price}
                onChange={(e) => setServiceForm((s) => ({ ...s, price: e.target.value }))}
                className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Pricing Model</label>
              <select
                value={serviceForm.pricingType}
                onChange={(e) => setServiceForm((s) => ({ ...s, pricingType: e.target.value }))}
                className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
              >
                <option value="STARTING_FROM">Starting from</option>
                <option value="FIXED">Fixed price</option>
                <option value="HOURLY">Hourly rate</option>
                <option value="NEGOTIABLE">Negotiable</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Estimated Duration (mins)</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 60"
                value={serviceForm.duration}
                onChange={(e) => setServiceForm((s) => ({ ...s, duration: e.target.value }))}
                className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-ink focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-xs"
          >
            Add Service Listing
          </button>
        </form>
      </div>

      {/* Edit Service Modal */}
      {editModalOpen && editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEditedService}
            className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-bold text-ink flex items-center gap-2">
              <Edit2 className="h-4 w-4 text-brand" /> Edit Service Details
            </h3>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Service Title *</label>
              <input
                required
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Category *</label>
              <select
                required
                value={editForm.categoryId}
                onChange={(e) => setEditForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Description</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Price (NPR) *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={editForm.price}
                  onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                  className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Pricing Model</label>
                <select
                  value={editForm.pricingType}
                  onChange={(e) => setEditForm((f) => ({ ...f, pricingType: e.target.value }))}
                  className="w-full rounded-lg border border-border p-2.5 text-xs text-ink bg-card focus:border-brand focus:outline-none"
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
                className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
              />
              <span className="text-xs font-medium text-ink">Service is Active & Available for Booking</span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-ink hover:bg-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingEdit}
                className="rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand/90 disabled:opacity-60"
              >
                {submittingEdit ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
