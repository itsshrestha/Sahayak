import { useState } from 'react';
import { Save, Shield, Percent, Wrench, CheckCircle2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [commissionRate, setCommissionRate] = useState(10);
  const [autoApprove, setAutoApprove] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [savedMessage, setSavedMessage] = useState(false);

  function handleSaveSettings(e) {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-medium text-ink">System settings</h1>
        <p className="text-sm text-muted mt-1">
          Configure platform commission rates, verification rules, and maintenance state.
        </p>
      </div>

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-lg bg-[#eef7f0] border border-[#bbf7d0] p-3.5 text-xs font-medium text-[#15803d] animate-fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>Platform settings saved.</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Marketplace Fees */}
        <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Percent className="h-4 w-4 text-muted" strokeWidth={1.5} />
            <h2 className="text-sm font-medium text-ink">Commission &amp; financials</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1.5">
                Platform commission fee (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-border-strong bg-card px-3 pr-8 font-mono text-sm tabular-nums text-ink focus:border-brand focus:outline-none"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                  %
                </span>
              </div>
              <p className="text-xs text-muted mt-1.5">
                Deducted from completed provider booking payouts.
              </p>
            </div>
          </div>
        </div>

        {/* Verification & Approvals */}
        <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Shield className="h-4 w-4 text-muted" strokeWidth={1.5} />
            <h2 className="text-sm font-medium text-ink">Verification &amp; security rules</h2>
          </div>

          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between gap-4 p-3.5 rounded-lg border border-border bg-surface/60 cursor-pointer">
              <div>
                <span className="font-medium text-ink block">
                  Auto-approve verification requests
                </span>
                <span className="text-muted text-xs mt-0.5 block">
                  Automatically verify providers upon document submission without manual review.
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoApprove}
                onChange={(e) => setAutoApprove(e.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-brand shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-lg border border-border bg-surface/60 cursor-pointer">
              <div>
                <span className="font-medium text-ink block">
                  Email alerts for new verifications
                </span>
                <span className="text-muted text-xs mt-0.5 block">
                  Receive admin email notifications when a provider submits credentials.
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-brand shrink-0"
              />
            </label>
          </div>
        </div>

        {/* Maintenance Controls */}
        <div className="rounded-xl border border-border bg-card p-6 card-rest space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Wrench className="h-4 w-4 text-muted" strokeWidth={1.5} />
            <h2 className="text-sm font-medium text-ink">System maintenance</h2>
          </div>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-lg border border-amber-200 bg-amber-50/70 cursor-pointer">
            <div>
              <span className="font-medium text-amber-900 text-sm block">
                System maintenance mode
              </span>
              <span className="text-amber-800 text-xs mt-0.5 block">
                Temporarily pause new customer booking requests during platform updates.
              </span>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="h-4 w-4 rounded border-amber-300 accent-amber-700 shrink-0"
            />
          </label>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
          >
            <Save className="h-4 w-4" strokeWidth={1.5} />
            <span>Save system settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
