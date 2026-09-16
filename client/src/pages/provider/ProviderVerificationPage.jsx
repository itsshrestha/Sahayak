import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ShieldAlert, Clock, AlertCircle, CheckCircle, FileText, Upload, ArrowLeft } from 'lucide-react';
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
      setError('Please provide a document reference URL or document ID.');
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

      setSuccessMessage('Verification documents submitted successfully! Admin review in progress.');
      fetchStatus();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit verification request.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  const vStatus = statusInfo?.verificationStatus || 'PENDING';
  const isVerified = statusInfo?.isVerified;
  const rejectionReason = statusInfo?.rejectionReason;
  const latestRequest = statusInfo?.latestRequest;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-8">
      <Link
        to="/provider/dashboard"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl flex items-center gap-2">
          <BadgeCheck className="h-7 w-7 text-brand" /> Provider Identity & Business Verification
        </h1>
        <p className="text-sm text-muted mt-1">
          Verified providers earn an official badge, higher ranking in search match scores, and increased customer trust.
        </p>
      </div>

      {successMessage && (
        <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-4 text-emerald-800 border border-emerald-200 text-sm font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          {error}
        </div>
      )}

      {/* Status Card Banner */}
      {isVerified ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900 space-y-2">
          <div className="flex items-center gap-2">
            <BadgeCheck className="h-6 w-6 text-emerald-600 shrink-0" />
            <h2 className="text-lg font-bold">Your Account is Officially Verified!</h2>
          </div>
          <p className="text-sm text-emerald-800">
            Congratulations! Your business documents have been reviewed and approved. Your profile displays the Verified Provider badge across all Nepal marketplace search results.
          </p>
        </div>
      ) : vStatus === 'PENDING' && latestRequest ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-6 text-blue-900 space-y-2">
          <div className="flex items-center gap-2">
            <Clock className="h-6 w-6 text-blue-600 shrink-0" />
            <h2 className="text-lg font-bold">Verification Application Pending Review</h2>
          </div>
          <p className="text-sm text-blue-800">
            Your verification application submitted on{' '}
            <span className="font-semibold">
              {new Date(latestRequest.createdAt).toLocaleDateString()}
            </span>{' '}
            is currently under admin evaluation. You will be notified once reviewed.
          </p>
        </div>
      ) : vStatus === 'REJECTED' ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-900 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-red-600 shrink-0" />
            <h2 className="text-lg font-bold">Verification Request Needs Correction</h2>
          </div>
          <p className="text-sm text-red-800">
            Reason for decline: <span className="font-semibold italic">"{rejectionReason || 'Documents could not be validated.'}"</span>
          </p>
          <p className="text-xs text-red-700">Please re-verify your information and submit updated documents below.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-2">
          <h2 className="text-lg font-bold text-ink">Submit Business Verification Credentials</h2>
          <p className="text-sm text-muted">
            Provide official government registration or identification documents to verify your business.
          </p>
        </div>
      )}

      {/* Verification Application Form (if not already verified) */}
      {!isVerified && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-6">
          <h2 className="text-lg font-bold text-ink border-b border-border pb-3">
            {vStatus === 'REJECTED' ? 'Resubmit Verification Document' : 'Document Submission Form'}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">Select Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink bg-card focus:border-brand focus:outline-none"
              >
                <option value="citizenship">Nepali Citizenship Certificate (Nagarikta)</option>
                <option value="pan">PAN / VAT Registration Certificate</option>
                <option value="license">Trade / Business Operating License</option>
                <option value="passport">National Passport</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink mb-1">
                Document Identification / File URL Reference
              </label>
              <input
                type="text"
                value={docUrlInput}
                onChange={(e) => setDocUrlInput(e.target.value)}
                placeholder="e.g. Document Reg No. #4829102 or Cloud Storage Image Link"
                className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                required
              />
              <p className="text-xs text-muted mt-1">
                Enter your official certificate registration number or a valid document image link for admin inspection.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink mb-1">Additional Notes for Reviewer (Optional)</label>
              <textarea
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                rows={3}
                placeholder="Mention issue details, issuing authority office, or registration year..."
                className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Upload className="h-4 w-4" />
            {submitting ? 'Submitting Documents...' : 'Submit Verification Request'}
          </button>
        </form>
      )}
    </div>
  );
}
