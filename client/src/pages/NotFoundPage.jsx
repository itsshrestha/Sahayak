import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center animate-fade-in">
      <p className="font-mono text-6xl font-medium tabular-nums text-muted">404</p>

      <h1 className="mt-4 text-2xl sm:text-3xl font-medium text-ink">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm text-ink-secondary leading-relaxed">
        The page you are looking for does not exist or has been moved.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
        >
          <Home className="h-4 w-4" strokeWidth={1.5} />
          <span>Go home</span>
        </Link>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-card px-5 text-sm font-medium text-ink hover:bg-surface transition-colors duration-150"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Go back</span>
        </button>
      </div>

      <div className="mt-10">
        <p className="text-xs text-muted mb-3">Quick links</p>
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { to: '/providers', label: 'Browse providers' },
            { to: '/services', label: 'Services' },
            { to: '/register', label: 'Create account' },
          ].map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-ink-secondary hover:text-ink hover:border-border-strong transition-colors duration-150"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
