import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyProviderProfile, createProviderProfile } from '../../api/providerApi';
import { getCategories } from '../../api/categoryApi';
import { createService, deleteService } from '../../api/serviceApi';
import { formatPrice } from '../../utils/format';
import { useAuth } from '../../contexts/AuthContext';

const emptyProfile = {
  businessName: '',
  description: '',
  phone: '',
  email: '',
  province: 'Bagmati',
  city: '',
  area: '',
  yearsOfExperience: 0,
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
      setMessage('Provider profile created. Verification is pending.');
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

  async function handleDeactivate(id) {
    try {
      await deleteService(id);
      setMessage('Service deactivated.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not deactivate service.');
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted">Loading…</div>;
  }

  if (!profile) {
    return (
      <section className="mx-auto max-w-lg px-4 py-10">
        <h1 className="text-2xl font-semibold text-ink">Create provider profile</h1>
        <p className="mt-2 text-sm text-muted">
          Customers will see this profile once an admin verifies you.
        </p>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <form onSubmit={handleCreateProfile} className="mt-6 space-y-3">
          {[
            ['businessName', 'Business name'],
            ['phone', 'Phone'],
            ['email', 'Business email'],
            ['province', 'Province'],
            ['city', 'City'],
            ['area', 'Area'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="mb-1 block text-sm font-medium text-ink" htmlFor={key}>
                {label}
              </label>
              <input
                id={key}
                required={key !== 'area'}
                value={profileForm[key]}
                onChange={(e) => setProfileForm((p) => ({ ...p, [key]: e.target.value }))}
                className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
          ))}
          <div>
            <label className="mb-1 block text-sm font-medium text-ink" htmlFor="years">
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
              className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={profileForm.description}
              onChange={(e) => setProfileForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Create profile
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Your services</h1>
          <p className="mt-1 text-sm text-muted">
            {profile.businessName} · Verification: {profile.verificationStatus}
          </p>
        </div>
        <Link to="/provider/dashboard" className="text-sm text-brand hover:underline">
          Back to dashboard
        </Link>
      </div>

      {message && <p className="mt-4 text-sm text-teal-700">{message}</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <ul className="mt-6 divide-y divide-border border border-border">
        {(profile.services || []).map((svc) => (
          <li key={svc.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="font-medium text-ink">{svc.name}</p>
              <p className="text-sm text-muted">
                {svc.category?.name} · {formatPrice(svc.price, svc.pricingType)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDeactivate(svc.id)}
              className="text-sm text-red-600 hover:underline"
            >
              Deactivate
            </button>
          </li>
        ))}
        {(profile.services || []).length === 0 && (
          <li className="px-4 py-6 text-sm text-muted">No services yet. Add your first one below.</li>
        )}
      </ul>

      <form onSubmit={handleCreateService} className="mt-8 max-w-xl space-y-3 border border-border p-4">
        <h2 className="font-medium text-ink">Add a service</h2>
        <select
          required
          value={serviceForm.categoryId}
          onChange={(e) => setServiceForm((s) => ({ ...s, categoryId: e.target.value }))}
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Service name"
          value={serviceForm.name}
          onChange={(e) => setServiceForm((s) => ({ ...s, name: e.target.value }))}
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        />
        <textarea
          placeholder="Description"
          value={serviceForm.description}
          onChange={(e) => setServiceForm((s) => ({ ...s, description: e.target.value }))}
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
          rows={3}
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            required
            type="number"
            min="1"
            placeholder="Price (NPR)"
            value={serviceForm.price}
            onChange={(e) => setServiceForm((s) => ({ ...s, price: e.target.value }))}
            className="rounded-md border border-border px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="1"
            placeholder="Duration (min)"
            value={serviceForm.duration}
            onChange={(e) => setServiceForm((s) => ({ ...s, duration: e.target.value }))}
            className="rounded-md border border-border px-3 py-2 text-sm"
          />
        </div>
        <select
          value={serviceForm.pricingType}
          onChange={(e) => setServiceForm((s) => ({ ...s, pricingType: e.target.value }))}
          className="w-full rounded-md border border-border px-3 py-2 text-sm"
        >
          <option value="STARTING_FROM">Starting from</option>
          <option value="FIXED">Fixed</option>
          <option value="HOURLY">Hourly</option>
          <option value="NEGOTIABLE">Negotiable</option>
        </select>
        <button
          type="submit"
          className="rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Add service
        </button>
      </form>
    </section>
  );
}
