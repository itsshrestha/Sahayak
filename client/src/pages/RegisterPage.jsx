import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Briefcase } from 'lucide-react';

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

      const loggedUser = await register(payload);

      if (loggedUser.role === 'PROVIDER') {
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

  const inputClass =
    'h-10 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink placeholder:text-muted outline-none focus:border-brand';

  return (
    <section className="mx-auto max-w-lg px-4 sm:px-6 py-12">
      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 card-rest">
        <h1 className="text-2xl font-medium text-ink">Create an account</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Join StuHelper to book local services or offer yours across Nepal.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <fieldset>
            <legend className="mb-2 text-xs font-medium text-ink">Account type</legend>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'CUSTOMER', label: 'Book services' },
                { value: 'PROVIDER', label: 'Offer services' },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex h-10 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium transition-colors duration-150 ${
                    form.role === option.value
                      ? 'border-brand bg-brand-soft text-brand-dark'
                      : 'border-border-strong bg-card text-ink-secondary hover:bg-surface hover:text-ink'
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
            <label htmlFor="fullName" className="mb-1.5 block text-xs font-medium text-ink">
              Full name
            </label>
            <input
              id="fullName"
              required
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              className={inputClass}
              placeholder="Delip Shrestha"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className={inputClass}
              placeholder="delip@example.com"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-xs font-medium text-ink">
                Phone number
              </label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
                placeholder="9841000000"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-ink">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                className={inputClass}
                placeholder="At least 8 characters"
              />
            </div>
          </div>

          {/* Dynamic provider fields */}
          {form.role === 'PROVIDER' && (
            <div className="rounded-xl border border-border bg-surface p-4 space-y-3 mt-4">
              <div className="flex items-center gap-2 text-ink text-xs font-semibold">
                <Briefcase className="h-4 w-4 text-brand" strokeWidth={1.5} />
                <span>Provider business details</span>
              </div>

              <div>
                <label htmlFor="businessName" className="mb-1.5 block text-xs font-medium text-ink">
                  Business or trading name
                </label>
                <input
                  id="businessName"
                  required
                  value={form.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  className={inputClass}
                  placeholder="Shrestha Electrical & Plumbing"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="city" className="mb-1.5 block text-xs font-medium text-ink">
                    City or district
                  </label>
                  <input
                    id="city"
                    required
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className={inputClass}
                    placeholder="Kathmandu"
                  />
                </div>

                <div>
                  <label htmlFor="province" className="mb-1.5 block text-xs font-medium text-ink">
                    Province
                  </label>
                  <input
                    id="province"
                    required
                    value={form.province}
                    onChange={(e) => updateField('province', e.target.value)}
                    className={inputClass}
                    placeholder="Bagmati"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="area" className="mb-1.5 block text-xs font-medium text-ink">
                    Area or neighborhood
                  </label>
                  <input
                    id="area"
                    value={form.area}
                    onChange={(e) => updateField('area', e.target.value)}
                    className={inputClass}
                    placeholder="Baneshwor"
                  />
                </div>

                <div>
                  <label htmlFor="yearsOfExperience" className="mb-1.5 block text-xs font-medium text-ink">
                    Years of experience
                  </label>
                  <input
                    id="yearsOfExperience"
                    type="number"
                    min="0"
                    value={form.yearsOfExperience}
                    onChange={(e) => updateField('yearsOfExperience', e.target.value)}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="mb-1.5 block text-xs font-medium text-ink">
                  Service overview
                </label>
                <textarea
                  id="description"
                  rows={2}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  className="w-full rounded-lg border border-border-strong bg-card p-3 text-sm text-ink placeholder:text-muted outline-none focus:border-brand"
                  placeholder="Summary of your expertise and services"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] transition-colors duration-150 hover:bg-brand-dark disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
