import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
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
      await reviewVerificationRequest(requestId, {
        status: 'APPROVED',
        reviewNotes: 'Verified by Admin.',
      });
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
    <div className="space-y-6">
      <Link
        to="/admin/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors duration-150"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        <span>Back to admin dashboard</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">Provider verifications</h1>
          <p className="text-sm text-muted mt-1">
            Review submitted credentials and approve verified provider badges.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchRequests}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-card px-3 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface transition-colors duration-150 self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Refresh queue</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-border gap-2">
        {['PENDING', 'APPROVED', 'REJECTED'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors duration-150 ${
              statusFilter === tab
                ? 'border-brand text-brand'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {tab.charAt(0) + tab.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      ) : requests.length === 0 ? (
        <EmptyState
          title={`No ${statusFilter.toLowerCase()} verification requests`}
          description="There are no verification applications matching this status."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const provider = req.provider || {};
            const user = provider.user || {};

            return (
              <div
                key={req.id}
                className="rounded-xl border border-border bg-card p-6 card-rest hover:border-border-strong transition-colors duration-150 flex flex-col md:flex-row md:items-center md:justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-ink text-lg">{provider.businessName}</h3>
                    {provider.verificationStatus === 'APPROVED' && (
                      <BadgeCheck className="h-4 w-4 text-brand shrink-0" strokeWidth={1.5} />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="font-medium text-ink-secondary">Owner: {user.name}</span>
                    {provider.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" strokeWidth={1.5} /> {provider.email}
                      </span>
                    )}
                    {provider.phone && (
                      <span className="flex items-center gap-1 font-mono tabular-nums">
                        <Phone className="h-3.5 w-3.5" strokeWidth={1.5} /> {provider.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} /> {provider.city},{' '}
                      {provider.province}
                    </span>
                  </div>

                  <div className="bg-surface p-3.5 rounded-lg border border-border space-y-1 text-xs">
                    <p className="font-medium text-ink">Document reference</p>
                    <p className="font-mono text-brand text-sm break-all">
                      {req.documentUrl || 'No URL specified'}
                    </p>
                    {req.notes && (
                      <p className="text-ink-secondary mt-1">Notes: {req.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-border shrink-0 gap-3">
                  <span className="font-mono text-xs tabular-nums text-muted">
                    Submitted {new Date(req.createdAt).toLocaleDateString()}
                  </span>

                  {req.status === 'PENDING' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={reviewingId === req.id}
                        onClick={() => handleApprove(req.id)}
                        className="h-9 rounded-lg bg-brand px-4 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 disabled:opacity-50 inline-flex items-center gap-1.5"
                      >
                        <CheckCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={reviewingId === req.id}
                        onClick={() => {
                          setSelectedRequest(req);
                          setRejectReasonInput('');
                          setRejectModalOpen(true);
                        }}
                        className="h-9 rounded-lg border border-red-200 bg-red-50 px-4 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors duration-150 disabled:opacity-50 inline-flex items-center gap-1.5"
                      >
                        <XCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}

                  {req.status === 'APPROVED' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-dark bg-brand-soft px-2.5 py-1 rounded-md border border-brand/20">
                      <CheckCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Approved</span>
                    </span>
                  )}

                  {req.status === 'REJECTED' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 bg-red-50 px-2.5 py-1 rounded-md border border-red-200">
                      <XCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Declined</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-card border border-border-strong p-6 popover-shadow space-y-4">
            <h3 className="text-base font-semibold text-ink">Decline verification request</h3>
            <p className="text-sm text-ink-secondary">
              Specify why{' '}
              <span className="font-medium text-ink">
                {selectedRequest.provider?.businessName}
              </span>
              &apos;s document was declined.
            </p>
            <textarea
              value={rejectReasonInput}
              onChange={(e) => setRejectReasonInput(e.target.value)}
              placeholder="Document photo unclear or registration number invalid"
              rows={3}
              className="w-full rounded-lg border border-border-strong p-3 text-sm text-ink bg-card placeholder:text-muted focus:border-brand focus:outline-none"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="h-9 rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={reviewingId === selectedRequest.id}
                onClick={handleConfirmReject}
                className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors duration-150"
              >
                {reviewingId === selectedRequest.id ? 'Processing…' : 'Confirm reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
