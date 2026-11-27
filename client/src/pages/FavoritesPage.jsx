import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, MapPin, BadgeCheck, ArrowRight } from 'lucide-react';
import { getCustomerFavorites, toggleFavorite } from '../api/favoriteApi';
import { formatRating } from '../utils/format';
import EmptyState from '../components/EmptyState';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    fetchFavorites();
  }, []);

  async function fetchFavorites() {
    setLoading(true);
    setError('');

    try {
      const res = await getCustomerFavorites({ limit: 20 });
      setFavorites(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load favorite providers.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(providerId) {
    setRemovingId(providerId);
    try {
      await toggleFavorite({ providerId });
      setFavorites((prev) => prev.filter((p) => p.id !== providerId));
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to remove favorite.');
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-medium text-ink">Favorite providers</h1>
        <p className="text-sm text-muted mt-1">
          Saved local professionals for quick rebooking.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-800 border border-red-200 text-sm font-medium">
          {error}
        </div>
      )}

      {favorites.length === 0 ? (
        <EmptyState
          title="No favorite providers saved yet"
          description="Use the heart action on any provider profile to save them here."
          action={
            <Link
              to="/providers"
              className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150"
            >
              Discover providers
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((provider) => {
            const categories = Array.from(
              new Set(provider.services?.map((s) => s.category?.name).filter(Boolean))
            );

            return (
              <div
                key={provider.id}
                className="rounded-xl border border-border bg-card p-5 card-rest hover:border-border-strong transition-colors duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-11 rounded-lg border border-border bg-surface text-ink font-mono font-medium flex items-center justify-center text-xs shrink-0">
                        {(provider.businessName || 'P').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-medium text-ink text-sm truncate">
                            {provider.businessName}
                          </h3>
                          {provider.isVerified && (
                            <BadgeCheck className="h-4 w-4 text-brand shrink-0" strokeWidth={1.5} title="Verified provider" />
                          )}
                        </div>
                        <p className="text-xs text-muted flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                          <span>
                            {provider.city}, {provider.province}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={removingId === provider.id}
                      onClick={() => handleRemove(provider.id)}
                      className="flex h-8 w-8 items-center justify-center text-red-600 rounded-lg hover:bg-red-50 transition-colors duration-150 shrink-0"
                      title="Remove from favorites"
                      aria-label="Remove from favorites"
                    >
                      <Heart className="h-4 w-4 fill-red-600" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-muted">
                    <span className="flex items-center gap-1 font-mono font-medium tabular-nums text-ink">
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" strokeWidth={1.5} />
                      {formatRating(provider.rating)} ({provider.totalReviews})
                    </span>
                    <span className="font-mono tabular-nums">
                      {provider.yearsOfExperience ? `${provider.yearsOfExperience}y exp` : ''}
                    </span>
                  </div>

                  {categories.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {categories.slice(0, 3).map((cat) => (
                        <span
                          key={cat}
                          className="inline-block rounded-md bg-surface px-2 py-0.5 text-xs text-ink-secondary font-medium border border-border"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-border">
                  <Link
                    to={`/providers/${provider.id}`}
                    className="h-9 w-full rounded-lg bg-brand px-3 text-xs font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 flex items-center justify-center gap-1.5"
                  >
                    <span>View &amp; book</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
