import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getCategories } from '../api/categoryApi';
import { getProviders } from '../api/providerApi';
import ProviderCard from '../components/ProviderCard';
import SearchBar from '../components/SearchBar';
import SkeletonGrid from '../components/SkeletonGrid';
import EmptyState from '../components/EmptyState';

export default function ProvidersPage() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filters = useMemo(
    () => ({
      q: params.get('q') || '',
      city: params.get('city') || '',
      category: params.get('category') || '',
      minRating: params.get('minRating') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      verifiedOnly: params.get('verifiedOnly') === 'true',
      availableToday: params.get('availableToday') === 'true',
      page: params.get('page') || '1',
    }),
    [params]
  );

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');

    const query = {
      limit: 12,
      page: filters.page,
      ...(filters.q ? { q: filters.q } : {}),
      ...(filters.city ? { city: filters.city } : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.minRating ? { minRating: filters.minRating } : {}),
      ...(filters.minPrice ? { minPrice: filters.minPrice } : {}),
      ...(filters.maxPrice ? { maxPrice: filters.maxPrice } : {}),
      ...(filters.verifiedOnly ? { verifiedOnly: true } : {}),
      ...(filters.availableToday ? { availableToday: true } : {}),
    };

    getProviders(query)
      .then((res) => setResult(res.data || { items: [], pagination: null }))
      .catch(() => {
        setResult({ items: [], pagination: null });
        setError("We couldn't load the providers right now.");
      })
      .finally(() => setLoading(false));
  }, [filters]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value === '' || value === false || value == null) next.delete(key);
    else next.set(key, String(value));
    if (key !== 'page') next.delete('page');
    setParams(next);
  }

  const pagination = result.pagination;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Providers</h1>
      <p className="mt-2 text-sm text-muted">
        Compare local professionals by rating, price, and location.
      </p>

      <div className="mt-6 max-w-3xl">
        <SearchBar
          initialService={filters.q}
          initialCity={filters.city}
          categories={categories}
          compact
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-4 text-sm">
          <div>
            <label className="mb-1.5 block font-medium text-ink" htmlFor="filter-category">
              Category
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 outline-none focus:border-brand"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-ink" htmlFor="filter-rating">
              Minimum rating
            </label>
            <select
              id="filter-rating"
              value={filters.minRating}
              onChange={(e) => updateFilter('minRating', e.target.value)}
              className="w-full rounded-md border border-border px-3 py-2 outline-none focus:border-brand"
            >
              <option value="">Any</option>
              <option value="4">4+</option>
              <option value="4.5">4.5+</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1.5 block font-medium text-ink" htmlFor="min-price">
                Min NPR
              </label>
              <input
                id="min-price"
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-medium text-ink" htmlFor="max-price">
                Max NPR
              </label>
              <input
                id="max-price"
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="w-full rounded-md border border-border px-3 py-2 outline-none focus:border-brand"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-ink">
            <input
              type="checkbox"
              checked={filters.verifiedOnly}
              onChange={(e) => updateFilter('verifiedOnly', e.target.checked)}
            />
            Verified only
          </label>

          <label className="flex items-center gap-2 text-ink">
            <input
              type="checkbox"
              checked={filters.availableToday}
              onChange={(e) => updateFilter('availableToday', e.target.checked)}
            />
            Has weekly schedule
          </label>
        </aside>

        <div>
          {loading && <SkeletonGrid />}
          {!loading && error && (
            <EmptyState title="Something went wrong." description={error} />
          )}
          {!loading && !error && result.items.length === 0 && (
            <EmptyState
              title="No providers match your filters."
              description="Try widening the price range or clearing filters."
              action={
                <Link to="/providers" className="text-sm font-medium text-brand hover:underline">
                  Clear filters
                </Link>
              }
            />
          )}
          {!loading && !error && result.items.length > 0 && (
            <>
              <p className="mb-4 text-sm text-muted">
                {pagination?.total || result.items.length} providers · sorted by match score
              </p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((p) => (
                  <ProviderCard key={p.id} provider={p} />
                ))}
              </div>
              {pagination && pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={Number(filters.page) <= 1}
                    onClick={() => updateFilter('page', String(Number(filters.page) - 1))}
                    className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-muted">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={Number(filters.page) >= pagination.totalPages}
                    onClick={() => updateFilter('page', String(Number(filters.page) + 1))}
                    className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
