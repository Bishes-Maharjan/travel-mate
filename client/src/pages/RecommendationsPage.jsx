import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Sparkles, Calendar, Users } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/client.js';
import { EmptyState, ErrorBanner, LoadingSpinner, StatusBadge } from '../components/UiStates.jsx';
import { formatDate, formatNPR } from '../utils/constants.js';

export default function RecommendationsPage() {
  const [travelers, setTravelers] = useState(1);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsPreferences, setNeedsPreferences] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});

  const fetchRecommendations = async () => {
    setLoading(true);
    setError('');
    setNeedsPreferences(false);
    try {
      const body = { travelers: Number(travelers) || 1 };
      if (dateFrom) body.dateFrom = dateFrom;
      if (dateTo) body.dateTo = dateTo;
      const res = await api.post('/recommendations', body);
      setRecommendations(res.data.recommendations);
    } catch (err) {
      if (err?.response?.data?.error?.code === 'PREFERENCES_REQUIRED') {
        setNeedsPreferences(true);
      } else {
        setError(getApiErrorMessage(err, 'Failed to compute recommendations'));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const toggleBreakdown = (pkgId) => {
    setExpandedIds((prev) => ({ ...prev, [pkgId]: !prev[pkgId] }));
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchRecommendations();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 inline-flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-600" />
            Personalized Recommendations
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ranked from your saved preferences and live departure availability.
          </p>
        </div>
        <Link
          to="/preferences"
          className="px-4 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-50 w-fit"
        >
          Edit Preferences
        </Link>
      </div>

      <form
        onSubmit={handleFilterSubmit}
        className="bg-white border border-slate-200 rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Travelers</label>
          <div className="relative">
            <Users className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="number"
              min="1"
              max="10"
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Earliest Date</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Latest Date</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
        >
          Update Matches
        </button>
      </form>

      {loading && <LoadingSpinner label="Scoring packages for you..." />}
      {error && <ErrorBanner message={error} onRetry={fetchRecommendations} />}

      {!loading && needsPreferences && (
        <EmptyState
          title="Save your preferences first"
          description="Set your budget, duration, and travel style so TravelMate can calculate transparent match scores."
          action={
            <Link
              to="/preferences"
              className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg"
            >
              Set Travel Preferences
            </Link>
          }
        />
      )}

      {!loading && !error && !needsPreferences && recommendations.length === 0 && (
        <EmptyState
          title="No available departures match these dates"
          description="Try fewer travelers or a wider travel date window."
        />
      )}

      {!loading && !error && recommendations.length > 0 && (
        <div className="space-y-5">
          {recommendations.map((rec, index) => {
            const pkg = rec.package;
            const isOpen = Boolean(expandedIds[pkg.id]);

            return (
              <div
                key={pkg.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
              >
                <div className="p-5 sm:p-6 flex flex-col md:flex-row gap-5">
                  <img
                    src={pkg.destination?.imageUrl}
                    alt={pkg.destination?.name}
                    className="w-full md:w-56 h-44 object-cover rounded-xl shrink-0 bg-slate-200"
                  />

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
                            #{index + 1}
                          </span>
                          <StatusBadge status={pkg.travelStyle} />
                          <span className="text-xs text-slate-500 font-medium">
                            {pkg.destination?.name}
                          </span>
                        </div>

                        <div className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
                          {rec.totalScore}% Match
                        </div>
                      </div>

                      <h2 className="text-xl font-bold text-slate-900 mt-2">{pkg.title}</h2>
                      <p className="text-sm text-slate-600 mt-1">{pkg.description}</p>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <span className="font-bold text-emerald-700 text-base">
                          {formatNPR(pkg.pricePerPerson)}
                        </span>
                        <span className="text-slate-600">{pkg.durationDays} days</span>
                        {pkg.nextDeparture && (
                          <span className="inline-flex items-center gap-1 text-slate-600 text-xs">
                            <Calendar className="w-3.5 h-3.5" />
                            Next: {formatDate(pkg.nextDeparture.startDate)} ({pkg.nextDeparture.seatsLeft} seats left)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleBreakdown(pkg.id)}
                          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1"
                        >
                          Why this score
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        <Link
                          to={`/packages/${pkg.id}`}
                          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                        >
                          View &amp; Book
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="bg-slate-50 border-t border-slate-200 px-5 sm:px-6 py-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                      Transparent Score Breakdown (Total: {rec.totalScore}/100)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {rec.breakdown.map((item) => {
                        const pct = Math.round(item.value * 100);
                        return (
                          <div key={item.factor} className="bg-white p-3 rounded-lg border border-slate-200">
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-semibold text-slate-800">
                                {item.factor}{' '}
                                <span className="text-slate-400 font-normal">
                                  ({Math.round(item.weight * 100)}% weight)
                                </span>
                              </span>
                              <span className="font-semibold text-emerald-700">
                                +{item.contribution} pts ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
