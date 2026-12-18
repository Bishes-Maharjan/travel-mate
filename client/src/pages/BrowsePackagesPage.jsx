import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/client.js';
import PackageCard from '../components/PackageCard.jsx';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/UiStates.jsx';
import { DESTINATION_CATEGORIES, TRAVEL_STYLES } from '../utils/constants.js';

const initialFilters = {
  q: '',
  category: '',
  travelStyle: '',
  minPrice: '',
  maxPrice: '',
  minDays: '',
  maxDays: '',
};

export default function BrowsePackagesPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [applied, setApplied] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ packages: [], pagination: { page: 1, totalPages: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPackages = async (activeFilters, targetPage) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 9 };
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) params[k] = v;
      });
      const res = await api.get('/packages', { params });
      setData(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load packages'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages(applied, page);
  }, [applied, page]);

  const handleApply = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied({ ...filters });
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setApplied(initialFilters);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Browse Travel Packages</h1>
        <p className="text-sm text-slate-600 mt-1">
          Filter by destination category, budget (NPR), duration, and travel style.
        </p>
      </div>

      <form
        onSubmit={handleApply}
        className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              placeholder="Search destination or package..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Categories</option>
            {DESTINATION_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filters.travelStyle}
            onChange={(e) => setFilters((f) => ({ ...f, travelStyle: e.target.value }))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Travel Styles</option>
            {TRAVEL_STYLES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
            placeholder="Min NPR"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
            placeholder="Max NPR"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="number"
            min="1"
            max="30"
            value={filters.minDays}
            onChange={(e) => setFilters((f) => ({ ...f, minDays: e.target.value }))}
            placeholder="Min Days"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="number"
            min="1"
            max="30"
            value={filters.maxDays}
            onChange={(e) => setFilters((f) => ({ ...f, maxDays: e.target.value }))}
            placeholder="Max Days"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {data.pagination.total} package{data.pagination.total === 1 ? '' : 's'} found
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5"
            >
              <X className="w-4 h-4" />
              Reset
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Apply Filters
            </button>
          </div>
        </div>
      </form>

      {loading && <LoadingSpinner label="Searching packages..." />}
      {error && <ErrorBanner message={error} onRetry={() => fetchPackages(applied, page)} />}

      {!loading && !error && data.packages.length === 0 && (
        <EmptyState
          title="No matching packages"
          description="Try widening your price range, duration, or clearing search filters."
          action={
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg"
            >
              Clear filters
            </button>
          }
        />
      )}

      {!loading && !error && data.packages.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3.5 py-2 text-sm font-medium border border-slate-300 rounded-lg bg-white disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600 px-3">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3.5 py-2 text-sm font-medium border border-slate-300 rounded-lg bg-white disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
