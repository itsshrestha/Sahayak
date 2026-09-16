import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories } from '../api/categoryApi';
import { getProviders } from '../api/providerApi';
import ProviderCard from '../components/ProviderCard';
import SkeletonGrid from '../components/SkeletonGrid';
import {
  Search, Zap, Shield, Star, BadgeCheck, ChevronRight,
  Wrench, Plug, Paintbrush, Camera, GraduationCap, Car
} from 'lucide-react';

const POPULAR_ICONS = {
  Electrician: Plug,
  Plumber: Wrench,
  Painter: Paintbrush,
  Photographer: Camera,
  Tutor: GraduationCap,
  Mechanic: Car,
};

const STATS = [
  { value: '500+', label: 'Verified Providers' },
  { value: '10K+', label: 'Jobs Completed' },
  { value: '4.8★', label: 'Average Rating' },
  { value: '17', label: 'Service Categories' },
];

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));

    getProviders({ verifiedOnly: true, limit: 6 })
      .then((res) => setFeatured(res.data?.items || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoadingFeatured(false));
  }, []);

  const popular = categories.filter((c) => Object.keys(POPULAR_ICONS).includes(c.name));
  const displayedCategories = popular.length ? popular : categories.slice(0, 6);

  function handleSearch(e) {
    e.preventDefault();
    const qs = searchQuery.trim();
    if (qs) {
      navigate(`/providers?q=${encodeURIComponent(qs)}`);
    } else {
      navigate('/providers');
    }
  }

  return (
    <div>
      {/* ─── Hero ──────────────────────────────────────────────────────── */}
      <section className="gradient-hero relative overflow-hidden">
        {/* Decorative circles */}
        <div className="pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-white/5 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 -left-16 h-60 w-60 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-white/20 mb-6">
              <Zap className="h-3.5 w-3.5" />
              Nepal's local service marketplace
            </span>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-tight">
              Find trusted local
              <br />
              <span className="text-teal-300">professionals</span> near you.
            </h1>
            <p className="mt-5 max-w-xl text-base text-teal-100/80 leading-relaxed">
              Book electricians, plumbers, tutors, photographers and more — all verified,
              rated, and ready for your schedule.
            </p>

            {/* Search */}
            <form onSubmit={handleSearch} className="mt-8 flex max-w-xl gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search electrician, cleaner, tutor…"
                  className="w-full rounded-xl bg-white py-3 pl-10 pr-4 text-sm text-ink shadow-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark transition-colors"
              >
                Search
              </button>
            </form>

            {/* Trust signals */}
            <div className="mt-6 flex flex-wrap gap-4">
              {['No booking fees', 'Verified providers', 'Instant availability'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 text-xs text-teal-200">
                  <BadgeCheck className="h-3.5 w-3.5 text-teal-400" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 40" className="w-full" preserveAspectRatio="none">
            <path d="M0,40 C360,0 1080,0 1440,40 L1440,40 L0,40 Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ─── Stats bar ─────────────────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-bold text-ink">{s.value}</p>
                <p className="text-xs text-muted mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Popular categories ─────────────────────────────────────────── */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-ink">Popular categories</h2>
            <Link to="/services" className="flex items-center gap-1 text-sm font-medium text-brand hover:underline">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {displayedCategories.map((cat) => {
              const Icon = POPULAR_ICONS[cat.name];
              return (
                <Link
                  key={cat.id}
                  to={`/services/${cat.slug}`}
                  className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-5 text-center transition-all hover:border-brand hover:shadow-md hover:-translate-y-0.5"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/8 text-brand group-hover:bg-brand group-hover:text-white transition-all">
                    {Icon ? <Icon className="h-6 w-6" /> : <Wrench className="h-6 w-6" />}
                  </div>
                  <span className="text-xs font-semibold text-ink leading-tight">{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── How it works ──────────────────────────────────────────────── */}
      <section className="bg-surface border-y border-border py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-xl font-bold text-ink text-center mb-10">How it works</h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Find a service',
                body: 'Search by category or keyword across Nepali cities.',
                color: 'bg-brand/8 text-brand',
              },
              {
                step: '02',
                title: 'Choose a professional',
                body: 'Compare ratings, prices, and verified badges before you commit.',
                color: 'bg-amber-50 text-amber-600',
              },
              {
                step: '03',
                title: 'Book with confidence',
                body: 'Pick your time slot and get instant confirmation.',
                color: 'bg-violet-50 text-violet-600',
              },
            ].map((item) => (
              <li
                key={item.step}
                className="relative rounded-xl border border-border bg-white p-6 card-shadow"
              >
                <span className={`inline-flex items-center justify-center h-10 w-10 rounded-xl text-sm font-bold mb-4 ${item.color}`}>
                  {item.step}
                </span>
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── Featured providers ─────────────────────────────────────────── */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-ink">Featured providers</h2>
              <p className="text-sm text-muted mt-0.5">Top-rated, verified professionals ready to help</p>
            </div>
            <Link to="/providers" className="flex items-center gap-1 text-sm font-medium text-brand hover:underline">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div>
            {loadingFeatured ? (
              <SkeletonGrid count={6} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((p) => (
                  <ProviderCard key={p.id} provider={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── Why us ─────────────────────────────────────────────────────── */}
      <section className="py-14 border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-xl font-bold text-ink text-center mb-8">Why StuHelper?</h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: <BadgeCheck className="h-6 w-6" />,
                title: 'Verified Professionals',
                body: 'Every provider is reviewed and verified before listing on our platform.',
                color: 'bg-teal-50 text-teal-700',
              },
              {
                icon: <Star className="h-6 w-6" />,
                title: 'Transparent Ratings',
                body: 'See real reviews from real customers — no fake scores.',
                color: 'bg-amber-50 text-amber-700',
              },
              {
                icon: <Shield className="h-6 w-6" />,
                title: 'Secure & Simple',
                body: 'Book directly from your phone, no calls or back-and-forth needed.',
                color: 'bg-violet-50 text-violet-700',
              },
            ].map((item) => (
              <li key={item.title} className="rounded-xl border border-border bg-white p-6 card-shadow">
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl mb-4 ${item.color}`}>
                  {item.icon}
                </div>
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── CTA banner ─────────────────────────────────────────────────── */}
      <section className="gradient-hero py-14">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to find help?</h2>
          <p className="mt-3 text-teal-100/80 text-sm max-w-md mx-auto">
            Join thousands of Nepalis who've already found trusted local professionals through StuHelper.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/providers"
              className="rounded-xl bg-white px-6 py-2.5 text-sm font-semibold text-brand hover:bg-teal-50 transition-colors"
            >
              Browse Providers
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              List Your Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
