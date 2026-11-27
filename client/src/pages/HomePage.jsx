import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories } from '../api/categoryApi';
import { getProviders } from '../api/providerApi';
import ProviderCard from '../components/ProviderCard';
import SkeletonGrid from '../components/SkeletonGrid';
import {
  Search,
  Shield,
  Star,
  BadgeCheck,
  ChevronRight,
  MapPin,
  Clock,
  Wrench,
  Plug,
  Paintbrush,
  Camera,
  GraduationCap,
  Car,
  ArrowRight,
} from 'lucide-react';

const POPULAR_ICONS = {
  Electrician: Plug,
  Plumber: Wrench,
  Painter: Paintbrush,
  Photographer: Camera,
  Tutor: GraduationCap,
  Mechanic: Car,
};

const PREVIEW_SLOTS = ['09:30 AM', '11:00 AM', '02:00 PM', '04:30 PM'];

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPreviewSlot, setSelectedPreviewSlot] = useState('11:00 AM');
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

  const groundingFacts = [
    { value: String(categories.length || 17), label: 'Service categories' },
    { value: '10', label: 'Cities covered' },
    { value: 'Rs. 0', label: 'Platform booking fee' },
    { value: '4-step', label: 'Live status tracking' },
  ];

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
      <section className="bg-canvas pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left: headline & search */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-muted">
                Kathmandu · Pokhara · Lalitpur · Bhaktapur
              </p>

              <h1 className="mt-4 font-display text-4xl font-normal leading-[1.06] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[56px]">
                Find verified local professionals across Nepal
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                Compare electricians, plumbers, tutors, and technicians with transparent NPR
                rates and real-time slot availability.
              </p>

              {/* Search */}
              <form onSubmit={handleSearch} className="mt-8 flex max-w-lg flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search electrician, plumber, tutor"
                    className="h-11 w-full rounded-lg border border-border-strong bg-card pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 active:scale-[0.98]"
                >
                  Search
                </button>
              </form>

              {/* Trust signals */}
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                {['No booking fees', 'Document-verified pros', 'Direct slot confirmation'].map(
                  (item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary"
                    >
                      <BadgeCheck className="h-4 w-4 text-brand shrink-0" strokeWidth={1.5} />
                      {item}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Right: Moment — live booking ledger preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-border-strong bg-card p-5 sm:p-6 card-rest">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface font-mono text-xs font-medium text-ink">
                      RE
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink truncate">
                          Rajesh Electricals
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-md border border-brand/25 bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-dark">
                          <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Verified
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted flex items-center gap-1.5">
                        <span>Electrical &amp; Wiring</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Baneshwor, Kathmandu
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" strokeWidth={1.5} />
                    <span className="font-mono font-medium text-ink">4.9</span>
                    <span className="text-xs text-muted">(24 reviews)</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-medium tabular-nums text-ink">Rs. 800/hr</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-ink">Available today</span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-muted">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                      60 min visit
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {PREVIEW_SLOTS.map((slot) => {
                      const active = selectedPreviewSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedPreviewSlot(slot)}
                          className={`h-9 rounded-lg border font-mono text-xs font-medium tabular-nums transition-colors duration-150 ${active
                            ? 'border-brand bg-brand text-[#fdfbf7]'
                            : 'border-border-strong bg-surface text-ink hover:border-brand hover:bg-brand-soft'
                            }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-muted">
                    <span>Selected slot: </span>
                    <span className="font-mono font-medium tabular-nums text-ink">
                      {selectedPreviewSlot}
                    </span>
                  </div>
                  <Link
                    to="/providers?q=Electrician"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 text-xs font-medium text-ink hover:border-brand hover:bg-brand hover:text-[#fdfbf7] transition-colors duration-150"
                  >
                    <span>Browse electricians</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Grounding strip ───────────────────────────────────────────── */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {groundingFacts.map((item) => (
              <div key={item.label}>
                <p className="font-mono text-2xl font-medium tabular-nums text-ink">{item.value}</p>
                <p className="text-xs text-muted mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Popular categories ────────────────────────────────────────── */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-medium text-ink">Popular categories</h2>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            >
              <span>View all</span>
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {displayedCategories.map((cat) => {
              const Icon = POPULAR_ICONS[cat.name];
              return (
                <Link
                  key={cat.id}
                  to={`/services/${cat.slug}`}
                  className="group flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5 card-rest transition-colors duration-150 hover:border-border-strong"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary group-hover:border-brand/30 group-hover:bg-brand-soft group-hover:text-brand-dark transition-colors duration-150">
                    {Icon ? (
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    ) : (
                      <Wrench className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    )}
                  </div>
                  <span className="text-sm font-medium text-ink leading-tight">{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── How it works ──────────────────────────────────────────────── */}
      <section className="bg-surface border-y border-border py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-medium text-ink mb-8">How it works</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Search by service and city',
                body: 'Browse categories or search local tradespeople across Nepali cities.',
              },
              {
                step: '02',
                title: 'Compare verified profiles',
                body: 'Check ratings, NPR rates, experience, and document verification status.',
              },
              {
                step: '03',
                title: 'Book an open time slot',
                body: 'Pick an available appointment window and track confirmation directly.',
              },
            ].map((item) => (
              <li
                key={item.step}
                className="rounded-xl border border-border bg-card p-6 card-rest"
              >
                <span className="font-mono text-xs font-medium tabular-nums text-brand">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-medium text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── Featured providers ────────────────────────────────────────── */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-medium text-ink">Featured providers</h2>
              <p className="text-sm text-muted mt-1">
                Verified professionals active across Nepal
              </p>
            </div>
            <Link
              to="/providers"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            >
              <span>View all</span>
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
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

      {/* ─── Why StuHelper ─────────────────────────────────────────────── */}
      <section className="py-16 border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-medium text-ink mb-8">Built for local reliability</h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: BadgeCheck,
                title: 'Document-checked providers',
                body: 'Providers submit citizenship, PAN, or trade credentials before receiving a verified badge.',
              },
              {
                icon: Star,
                title: 'Reviews from completed jobs',
                body: 'Ratings are tied directly to completed bookings so feedback reflects real work.',
              },
              {
                icon: Shield,
                title: 'Conflict-free scheduling',
                body: 'Available slots reflect weekly hours and blocked dates to prevent double bookings.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="rounded-xl border border-border bg-card p-6 card-rest"
                >
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-brand mb-4">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-base font-medium text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm text-ink-secondary leading-relaxed">{item.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ─── CTA banner ────────────────────────────────────────────────── */}
      <section className="bg-ink text-[#fdfbf7] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-normal sm:text-4xl">
              Ready to book a local professional
            </h2>
            <p className="mt-2 text-sm text-[#d6cfc3] max-w-lg">
              Compare verified services near you or register your trade to start accepting bookings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/providers"
              className="inline-flex h-11 items-center rounded-lg bg-[#fdfbf7] px-5 text-sm font-medium text-ink hover:bg-surface transition-colors duration-150"
            >
              Browse providers
            </Link>
            <Link
              to="/register"
              className="inline-flex h-11 items-center rounded-lg border border-white/20 px-5 text-sm font-medium text-[#fdfbf7] hover:bg-white/10 transition-colors duration-150"
            >
              List your services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
