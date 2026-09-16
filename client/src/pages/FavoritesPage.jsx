import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, MapPin, BadgeCheck, Phone, ArrowRight } from 'lucide-react';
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
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">My Favorite Providers</h1>
        <p className="text-sm text-muted mt-1">
          Quickly access your saved local professionals and book services on demand.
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
          description="Click the heart icon on any provider profile to add them to your saved list for easy rebooking."
          actionLabel="Discover Providers"
          onAction={() => window.location.href = '/providers'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((provider) => {
            const categories = Array.from(
              new Set(provider.services?.map((s) => s.category?.name).filter(Boolean))
            );

            return (
              <div
                key={provider.id}
                className="rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-brand/10 text-brand font-bold flex items-center justify-center text-lg shrink-0">
                        {provider.businessName?.[0] || 'P'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-ink text-base">{provider.businessName}</h3>
                          {provider.isVerified && (
                            <BadgeCheck className="h-4 w-4 text-brand shrink-0" title="Verified Provider" />
                          )}
                        </div>
                        <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5" /> {provider.city}, {provider.province}
                        </p>
                      </div>
                    </div>

                    <button
                      disabled={removingId === provider.id}
                      onClick={() => handleRemove(provider.id)}
                      className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                      title="Remove from favorites"
                    >
                      <Heart className="h-5 w-5 fill-red-500" />
                    </button>
                  </div>

                  {/* Rating & Services */}
                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-muted">
                    <span className="flex items-center gap-1 font-semibold text-ink">
                      <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                      {formatRating(provider.rating)} ({provider.totalReviews})
                    </span>
                    <span>{provider.yearsOfExperience ? `${provider.yearsOfExperience} yrs exp` : ''}</span>
                  </div>

                  {categories.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {categories.slice(0, 3).map((cat) => (
                        <span
                          key={cat}
                          className="inline-block rounded-md bg-surface px-2 py-0.5 text-xs text-muted font-medium border border-border"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-border flex items-center gap-2">
                  <Link
                    to={`/providers/${provider.id}`}
                    className="w-full text-center rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand/90 transition-colors flex items-center justify-center gap-1"
                  >
                    View & Book <ArrowRight className="h-3.5 w-3.5" />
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
