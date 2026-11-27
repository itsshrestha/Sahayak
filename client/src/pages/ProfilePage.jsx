import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);

    try {
      await updateProfile({ fullName, phone: phone || null });
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-lg px-4 sm:px-6 py-10">
      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 card-rest">
        <h1 className="text-2xl font-medium text-ink">Profile</h1>
        <p className="mt-1.5 text-sm text-muted">
          Signed in as <span className="text-ink-secondary">{user?.email}</span> · {user?.role?.toLowerCase()}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {message && (
            <div className="rounded-lg border border-brand/25 bg-brand-soft px-3 py-2.5 text-sm text-brand-dark">
              {message}
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="fullName" className="mb-1.5 block text-xs font-medium text-ink">
              Full name
            </label>
            <input
              id="fullName"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-10 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink outline-none focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="phone" className="mb-1.5 block text-xs font-medium text-ink">
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-10 w-full rounded-lg border border-border-strong bg-card px-3 font-mono text-sm tabular-nums text-ink outline-none focus:border-brand"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-60 transition-colors duration-150"
          >
            {submitting ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </section>
  );
}
