import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Briefcase, Building2, MapPin } from 'lucide-react';

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    role: 'CUSTOMER',
    businessName: '',
    city: 'Kathmandu',
    province: 'Bagmati',
    area: '',
    description: '',
    yearsOfExperience: 1,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    const dest = user?.role === 'PROVIDER' ? '/provider/dashboard' : '/dashboard';
    return <Navigate to={dest} replace />;
  }

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password,
        role: form.role,
        ...(form.role === 'PROVIDER'
          ? {
              businessName: form.businessName || `${form.fullName}'s Services`,
              city: form.city || 'Kathmandu',
              province: form.province || 'Bagmati',
              area: form.area || undefined,
              description: form.description || undefined,
              yearsOfExperience: Number(form.yearsOfExperience) || 1,
            }
          : {}),
      };

      const user = await register(payload);

      if (user.role === 'PROVIDER') {
        navigate('/provider/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Create an account</h1>
      <p className="mt-2 text-sm text-muted">
        Join StuHelper to book local services or offer yours across Nepal.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'CUSTOMER', label: 'Book services' },
              { value: 'PROVIDER', label: 'Offer services' },
            ].map((option) => (
              <label
                key={option.value}
                className={`cursor-pointer rounded-xl border p-3 text-center text-xs font-bold transition-all ${
                  form.role === option.value
                    ? 'border-brand bg-brand/10 text-brand shadow-xs'
                    : 'border-border text-muted hover:border-border-dark'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={form.role === option.value}
                  onChange={() => updateField('role', option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="fullName" className="mb-1 block text-xs font-semibold text-ink">
            Full name *
          </label>
          <input
            id="fullName"
            required
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            className="w-full rounded-lg border border-border px-3 py-2 text-xs text-ink outline-none focus:border-brand"
            placeholder="e.g. Delip Shrestha"
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block text-xs font-semibold text-ink">
            Email address *
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            className="w-full rounded-lg border border-border px-3 py-2 text-xs text-ink outline-none focus:border-brand"
            placeholder="e.g. delip@example.com"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="phone" className="mb-1 block text-xs font-semibold text-ink">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-xs text-ink outline-none focus:border-brand"
              placeholder="e.g. 9841000000"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-semibold text-ink">
              Password *
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-xs text-ink outline-none focus:border-brand"
              placeholder="At least 8 characters"
            />
          </div>
        </div>

        {/* Dynamic Provider Fields */}
        {form.role === 'PROVIDER' && (
          <div className="rounded-xl border border-brand/20 bg-brand/5 p-4 space-y-3 mt-4">
            <div className="flex items-center gap-2 text-brand text-xs font-bold uppercase tracking-wider">
              <Briefcase className="h-4 w-4" /> Provider Business Details
            </div>

            <div>
              <label htmlFor="businessName" className="mb-1 block text-xs font-semibold text-ink">
                Business / Trading Name *
              </label>
              <input
                id="businessName"
                required
                value={form.businessName}
                onChange={(e) => updateField('businessName', e.target.value)}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                placeholder="e.g. Shrestha Electrical & Plumbing Services"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="city" className="mb-1 block text-xs font-semibold text-ink">
                  City / District *
                </label>
                <input
                  id="city"
                  required
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                  placeholder="e.g. Kathmandu"
                />
              </div>

              <div>
                <label htmlFor="province" className="mb-1 block text-xs font-semibold text-ink">
                  Province *
                </label>
                <input
                  id="province"
                  required
                  value={form.province}
                  onChange={(e) => updateField('province', e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                  placeholder="e.g. Bagmati"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="area" className="mb-1 block text-xs font-semibold text-ink">
                  Area / Location
                </label>
                <input
                  id="area"
                  value={form.area}
                  onChange={(e) => updateField('area', e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                  placeholder="e.g. Baneshwor"
                />
              </div>

              <div>
                <label htmlFor="yearsOfExperience" className="mb-1 block text-xs font-semibold text-ink">
                  Years of Experience
                </label>
                <input
                  id="yearsOfExperience"
                  type="number"
                  min="0"
                  value={form.yearsOfExperience}
                  onChange={(e) => updateField('yearsOfExperience', e.target.value)}
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="mb-1 block text-xs font-semibold text-ink">
                Service Overview & Bio
              </label>
              <textarea
                id="description"
                rows={2}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                placeholder="Brief summary of your expertise, tools, and services..."
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-dark disabled:opacity-60 shadow-xs"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </section>
  );
}
