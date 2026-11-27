import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  ShieldAlert,
  Clock,
  AlertCircle,
  CheckCircle,
  Upload,
  ArrowLeft,
} from 'lucide-react';
import { getVerificationStatus, submitVerification } from '../../api/verificationApi';

export default function ProviderVerificationPage() {
  const [statusInfo, setStatusInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [docType, setDocType] = useState('citizenship');
  const [docUrlInput, setDocUrlInput] = useState('');
  const [notesInput, setNotesInput] = useState('');

  useEffect(() => {
    fetchStatus();
  }, []);

  async function fetchStatus() {
    setLoading(true);
    setError('');
    try {
      const data = await getVerificationStatus();
      setStatusInfo(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load verification status.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!docUrlInput.trim()) {
      setError('Please provide a document reference URL or registration number.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      const fullDocRef = `[${docType.toUpperCase()}] ${docUrlInput.trim()}`;
      await submitVerification({
        documentUrl: fullDocRef,
        notes: notesInput,
      });

      setSuccessMessage('Verification documents submitted for admin review.');
      fetchStatus();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit verification request.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const vStatus = statusInfo?.verificationStatus || 'PENDING';
  const isVerified = statusInfo?.isVerified;
  const rejectionReason = statusInfo?.rejectionReason;
  const latestRequest = statusInfo?.latestRequest;

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        to="/provider/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors duration-150"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        <span>Back to dashboard</span>
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-ink">
          Identity &amp; business verification
        </h1>
        <p className="text-sm text-muted mt-1">
          Verified providers receive the verified badge and higher visibility in search results.
        </p>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg bg-[#eef7f0] p-4 text-[#15803d] border border-[#bbf7d0] text-sm font-medium">
          <CheckCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Status Card */}
      {isVerified ? (
        <div className="rounded-xl border border-brand/25 bg-brand-soft p-6 text-brand-dark space-y-2">
          <div className="flex items-center gap-2">
            <BadgeCheck className="h-5 w-5 text-brand shrink-0" strokeWidth={1.5} />
            <h2 className="text-base font-medium">Account verified</h2>
          </div>
          <p className="text-sm leading-relaxed">
            Your business documents have been approved. Your profile displays the verified badge across Nepal marketplace listings.
          </p>
        </div>
      ) : vStatus === 'PENDING' && latestRequest ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900 space-y-2">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-700 shrink-0" strokeWidth={1.5} />
            <h2 className="text-base font-medium">Verification pending review</h2>
          </div>
          <p className="text-sm text-amber-800">
            Submitted on{' '}
            <span className="font-mono font-medium tabular-nums">
              {new Date(latestRequest.createdAt).toLocaleDateString()}
            </span>
            . You will be notified once the admin team finishes reviewing.
          </p>
        </div>
      ) : vStatus === 'REJECTED' ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-900 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-600 shrink-0" strokeWidth={1.5} />
            <h2 className="text-base font-medium">Verification request needs correction</h2>
          </div>
          <p className="text-sm text-red-800">
            Reason: {rejectionReason || 'Documents could not be validated.'}
          </p>
          <p className="text-xs text-red-700">
            Review your details and submit updated credentials below.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-1.5">
          <h2 className="text-base font-medium text-ink">Submit verification credentials</h2>
          <p className="text-sm text-muted">
            Provide government registration or identification documents to verify your business.
          </p>
        </div>
      )}

      {/* Submission form */}
      {!isVerified && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 card-rest space-y-5">
          <h2 className="text-base font-medium text-ink border-b border-border pb-3">
            {vStatus === 'REJECTED' ? 'Resubmit verification document' : 'Document submission'}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">Document type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="h-10 w-full rounded-lg border border-border-strong px-3 text-sm text-ink bg-card focus:border-brand focus:outline-none"
              >
                <option value="citizenship">Nepali Citizenship Certificate (Nagarikta)</option>
                <option value="pan">PAN / VAT Registration Certificate</option>
                <option value="license">Trade / Business Operating License</option>
                <option value="passport">National Passport</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">
                Document registration number or file link
              </label>
              <input
                type="text"
                value={docUrlInput}
                onChange={(e) => setDocUrlInput(e.target.value)}
                placeholder="Registration no. 4829102 or document URL"
                className="h-10 w-full rounded-lg border border-border-strong px-3 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
                required
              />
              <p className="text-xs text-muted mt-1.5">
                Enter your certificate registration number or a link to your uploaded document.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">
                Notes for reviewer (optional)
              </label>
              <textarea
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                rows={3}
                placeholder="Issuing district office or registration year"
                className="w-full rounded-lg border border-border-strong p-3 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full sm:w-auto rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            <Upload className="h-4 w-4" strokeWidth={1.5} />
            <span>{submitting ? 'Submitting…' : 'Submit verification request'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
