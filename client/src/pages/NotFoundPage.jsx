import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center animate-fade-in">
      {/* Large 404 */}
      <div className="relative mb-6">
        <p className="text-[120px] font-black leading-none text-brand/10 select-none sm:text-[160px]">
          404
        </p>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-lg">
            <Search className="h-8 w-8" />
          </div>
        </div>
      </div>

      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm text-muted leading-relaxed">
        The page you're looking for doesn't exist or has been moved.
        Let's get you back to finding local professionals!
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors shadow-sm"
        >
          <Home className="h-4 w-4" />
          Go Home
        </Link>
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </button>
      </div>

      {/* Suggestion links */}
      <div className="mt-10">
        <p className="text-xs text-muted mb-3">Or explore these pages:</p>
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { to: '/providers', label: 'Browse Providers' },
            { to: '/services', label: 'Services' },
            { to: '/register', label: 'Create Account' },
          ].map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted hover:text-brand hover:border-brand transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
