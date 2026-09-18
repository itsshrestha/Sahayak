import { useState } from 'react';
import { Settings, Save, Shield, Percent, Bell, Wrench, CheckCircle2 } from 'lucide-react';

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
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <Settings className="h-6 w-6 text-brand" /> Platform System Settings
        </h1>
        <p className="text-sm text-muted mt-1">
          Configure global platform settings, service commission rates, and maintenance toggles.
        </p>
      </div>

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800 animate-fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Platform settings saved successfully!
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Marketplace Fees */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Percent className="h-4 w-4 text-brand" />
            <h2 className="text-sm font-bold text-ink">Commission & Financials</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Platform Commission Fee (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full rounded-lg border border-border bg-card p-2.5 text-xs text-ink focus:border-brand focus:outline-none pr-8"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">%</span>
              </div>
              <p className="text-[11px] text-muted mt-1">
                Deducted from completed provider booking payouts.
              </p>
            </div>
          </div>
        </div>

        {/* Verification & Approvals */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Shield className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-ink">Verification & Security Rules</h2>
          </div>

          <div className="space-y-4 text-xs">
            <label className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface/50 cursor-pointer">
              <div>
                <span className="font-semibold text-ink block">Auto-Approve Verification Requests</span>
                <span className="text-muted text-[11px]">
                  Automatically verify providers upon document upload without manual admin review.
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoApprove}
                onChange={(e) => setAutoApprove(e.target.checked)}
                className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface/50 cursor-pointer">
              <div>
                <span className="font-semibold text-ink block">Email Notifications for New Verifications</span>
                <span className="text-muted text-[11px]">
                  Receive immediate admin email alerts when a provider submits credentials.
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
              />
            </label>
          </div>
        </div>

        {/* Maintenance Controls */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Wrench className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-bold text-ink">System Maintenance</h2>
          </div>

          <label className="flex items-center justify-between p-3 rounded-lg border border-amber-200 bg-amber-50/50 cursor-pointer">
            <div>
              <span className="font-semibold text-amber-900 block">System Maintenance Mode</span>
              <span className="text-amber-700 text-[11px]">
                Temporarily pause new customer booking requests for platform updates.
              </span>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
            />
          </label>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand/90 transition-all shadow-xs"
          >
            <Save className="h-4 w-4" /> Save System Settings
          </button>
        </div>
      </form>
    </div>
  );
}
