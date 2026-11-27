import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../api/authApi';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [devToken, setDevToken] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setDevToken('');
    setSubmitting(true);

    try {
      const res = await forgotPassword(email);
      setMessage(res.message);
      if (res.data?.resetToken) {
        setDevToken(res.data.resetToken);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 sm:px-6 py-16">
      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 card-rest">
        <h1 className="text-2xl font-medium text-ink">Reset password</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Enter your email to receive reset instructions.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-lg border border-brand/25 bg-brand-soft px-3 py-2.5 text-sm text-brand-dark">
              {message}
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink outline-none focus:border-brand"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark disabled:opacity-60 transition-colors duration-150"
          >
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        {devToken && (
          <p className="mt-4 break-all rounded-lg border border-border bg-surface p-3 font-mono text-xs text-muted">
            Dev reset token:{' '}
            <Link
              to={`/reset-password?token=${devToken}`}
              className="font-sans font-medium text-brand hover:underline"
            >
              Continue to reset
            </Link>
          </p>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          <Link to="/login" className="font-medium text-brand hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
