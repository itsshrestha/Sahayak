import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, CheckCircle, XCircle, AlertCircle, ShieldAlert, RefreshCw, Phone, Mail, MapPin, Eye, ArrowLeft } from 'lucide-react';
import { listVerificationRequests, reviewVerificationRequest } from '../../api/verificationApi';
import EmptyState from '../../components/EmptyState';

export default function AdminVerificationsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('PENDING');

  const [reviewingId, setReviewingId] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectReasonInput, setRejectReasonInput] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  async function fetchRequests() {
    setLoading(true);
    setError('');

    try {
      const res = await listVerificationRequests({ status: statusFilter, limit: 20 });
      setRequests(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load verification requests.');
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(requestId) {
    setReviewingId(requestId);
    try {
      await reviewVerificationRequest(requestId, { status: 'APPROVED', reviewNotes: 'Verified by Admin.' });
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Approval failed.');
    } finally {
      setReviewingId(null);
    }
  }

  async function handleConfirmReject() {
    if (!selectedRequest) return;
    setReviewingId(selectedRequest.id);

    try {
      await reviewVerificationRequest(selectedRequest.id, {
        status: 'REJECTED',
        reviewNotes: rejectReasonInput.trim() || 'Document information could not be verified.',
      });
      setRejectModalOpen(false);
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Rejection failed.');
    } finally {
      setReviewingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <Link
        to="/admin/dashboard"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Admin Dashboard
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl flex items-center gap-2">
            <ShieldAlert className="h-7 w-7 text-brand" /> Provider Verification Approval Queue
          </h1>
          <p className="text-sm text-muted mt-1">
            Review submitted credentials and grant official Verified Provider badges.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted hover:text-ink hover:bg-surface transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Queue
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-border gap-2">
        {['PENDING', 'APPROVED', 'REJECTED'].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              statusFilter === tab
                ? 'border-brand text-brand font-bold'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      ) : requests.length === 0 ? (
        <EmptyState
          title={`No ${statusFilter.toLowerCase()} verification requests`}
          description="There are currently no verification applications matching this status."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const provider = req.provider || {};
            const user = provider.user || {};

            return (
              <div
                key={req.id}
                className="rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center md:justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-ink text-lg">{provider.businessName}</h3>
                    {provider.verificationStatus === 'APPROVED' && (
                      <BadgeCheck className="h-5 w-5 text-brand shrink-0" />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="flex items-center gap-1 font-medium text-ink">
                      Owner: {user.name}
                    </span>
                    {provider.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" /> {provider.email}
                      </span>
                    )}
                    {provider.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" /> {provider.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {provider.city}, {provider.province}
                    </span>
                  </div>

                  <div className="bg-surface p-3 rounded-lg border border-border space-y-1 text-xs">
                    <p className="font-semibold text-ink">Submitted Document Reference:</p>
                    <p className="font-mono text-brand text-sm">{req.documentUrl || 'No URL specified'}</p>
                    {req.notes && <p className="text-muted italic mt-1 font-sans">Notes: "{req.notes}"</p>}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-border shrink-0 gap-3">
                  <span className="text-xs text-muted">
                    Submitted {new Date(req.createdAt).toLocaleDateString()}
                  </span>

                  {req.status === 'PENDING' && (
                    <div className="flex items-center gap-2">
                      <button
                        disabled={reviewingId === req.id}
                        onClick={() => handleApprove(req.id)}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-1"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Approve Verification
                      </button>
                      <button
                        disabled={reviewingId === req.id}
                        onClick={() => {
                          setSelectedRequest(req);
                          setRejectReasonInput('');
                          setRejectModalOpen(true);
                        }}
                        className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50 flex items-center gap-1"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  )}

                  {req.status === 'APPROVED' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      <CheckCircle className="h-3.5 w-3.5" /> Approved Badge Active
                    </span>
                  )}

                  {req.status === 'REJECTED' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-200">
                      <XCircle className="h-3.5 w-3.5" /> Declined Request
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-card border border-border p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-ink">Decline Verification Request</h3>
            <p className="text-sm text-muted">
              Specify the reason why{' '}
              <span className="font-semibold text-ink">{selectedRequest.provider?.businessName}</span>'s document was declined:
            </p>
            <textarea
              value={rejectReasonInput}
              onChange={(e) => setRejectReasonInput(e.target.value)}
              placeholder="e.g. Document photo unclear, registration number invalid..."
              rows={3}
              className="w-full rounded-md border border-border p-3 text-sm text-ink bg-card focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Cancel
              </button>
              <button
                disabled={reviewingId === selectedRequest.id}
                onClick={handleConfirmReject}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {reviewingId === selectedRequest.id ? 'Processing...' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
