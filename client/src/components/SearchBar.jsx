import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SearchBar({
  initialService = '',
  initialCity = '',
  categories = [],
  compact = false,
}) {
  const navigate = useNavigate();
  const [service, setService] = useState(initialService);
  const [city, setCity] = useState(initialCity);

  const cityOptions = useMemo(
    () => [
      'Kathmandu',
      'Lalitpur',
      'Bhaktapur',
      'Hetauda',
      'Pokhara',
      'Bharatpur',
      'Biratnagar',
      'Birgunj',
      'Butwal',
      'Dharan',
    ],
    []
  );

  function handleSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (service.trim()) params.set('q', service.trim());
    if (city.trim()) params.set('city', city.trim());
    navigate(`/providers?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-3 sm:flex-row ${
        compact ? '' : 'rounded-xl border border-border bg-surface p-4 sm:p-5'
      }`}
    >
      <div className="flex-1">
        {!compact && (
          <label htmlFor="search-service" className="mb-1.5 block text-sm font-medium text-ink">
            Service needed
          </label>
        )}
        <input
          id="search-service"
          list="category-suggestions"
          value={service}
          onChange={(e) => setService(e.target.value)}
          placeholder="Electrician, plumber, tutor"
          className="h-10 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink placeholder:text-muted outline-none focus:border-brand"
        />
        <datalist id="category-suggestions">
          {categories.map((c) => (
            <option key={c.id} value={c.name} />
          ))}
        </datalist>
      </div>

      <div className="sm:w-44">
        {!compact && (
          <label htmlFor="search-city" className="mb-1.5 block text-sm font-medium text-ink">
            City
          </label>
        )}
        <input
          id="search-city"
          list="city-suggestions"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City"
          className="h-10 w-full rounded-lg border border-border-strong bg-card px-3 text-sm text-ink placeholder:text-muted outline-none focus:border-brand"
        />
        <datalist id="city-suggestions">
          {cityOptions.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <div className={compact ? '' : 'sm:self-end'}>
        <button
          type="submit"
          className="h-10 w-full rounded-lg bg-brand px-5 text-sm font-medium text-[#fdfbf7] hover:bg-brand-dark transition-colors duration-150 active:scale-[0.98] sm:w-auto"
        >
          Search
        </button>
      </div>
    </form>
  );
}
