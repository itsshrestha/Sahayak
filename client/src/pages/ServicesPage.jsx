import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategories } from '../api/categoryApi';
import { getProviders } from '../api/providerApi';
import ProviderCard from '../components/ProviderCard';
import SkeletonGrid from '../components/SkeletonGrid';
import EmptyState from '../components/EmptyState';

export default function ServicesPage() {
  const { category: categorySlug } = useParams();
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = categorySlug ? { category: categorySlug, limit: 24 } : { limit: 24 };

    getProviders(params)
      .then((res) => setProviders(res.data?.items || []))
      .catch(() => {
        setProviders([]);
        setError("We couldn't load providers right now.");
      })
      .finally(() => setLoading(false));
  }, [categorySlug]);

  const active = categories.find((c) => c.slug === categorySlug);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">
        {active ? active.name : 'Services'}
      </h1>
      <p className="mt-2 text-sm text-muted">
        {active?.description || 'Browse service categories and find local professionals.'}
      </p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <Link
          to="/services"
          className={`shrink-0 rounded-md px-3 py-1.5 text-sm ${
            !categorySlug ? 'bg-brand text-white' : 'border border-border text-muted'
          }`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            to={`/services/${c.slug}`}
            className={`shrink-0 rounded-md px-3 py-1.5 text-sm ${
              categorySlug === c.slug ? 'bg-brand text-white' : 'border border-border text-muted'
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-8">
        {loading && <SkeletonGrid />}
        {!loading && error && (
          <EmptyState title="Something went wrong." description={error} />
        )}
        {!loading && !error && providers.length === 0 && (
          <EmptyState
            title="No providers in this category yet."
            description="Try another category or search nearby cities."
            action={
              <Link to="/providers" className="text-sm font-medium text-brand hover:underline">
                Browse all providers
              </Link>
            }
          />
        )}
        {!loading && !error && providers.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {providers.map((p) => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
