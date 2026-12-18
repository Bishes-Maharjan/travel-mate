import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calendar, Check, Clock, MapPin, ListChecks } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/client.js';
import { ErrorBanner, LoadingSpinner, StatusBadge } from '../components/UiStates.jsx';
import { MONTHS, formatDate, formatNPR } from '../utils/constants.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function PackageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPackage = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/packages/${id}`);
      setPkg(res.data.package);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load package details'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackage();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading package details..." />;
  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <ErrorBanner message={error} onRetry={loadPackage} />
      </div>
    );
  }
  if (!pkg) return null;

  const monthNames = pkg.seasonMonths
    .map((m) => MONTHS.find((item) => item.value === m)?.label?.slice(0, 3))
    .filter(Boolean)
    .join(', ');

  const firstAvailableDeparture = pkg.departures.find((d) => d.seatsLeft > 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/packages" className="text-sm text-emerald-700 font-medium hover:underline">
        &larr; Back to packages
      </Link>

      <div className="mt-4 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="relative h-64 sm:h-80 bg-slate-200">
          <img
            src={pkg.destination?.imageUrl}
            alt={pkg.destination?.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusBadge status={pkg.travelStyle} />
              <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {pkg.destination?.name}, {pkg.destination?.region}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">{pkg.title}</h1>
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Overview</h2>
              <p className="text-slate-600 mt-2 leading-relaxed">{pkg.description}</p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">What&apos;s Included</h2>
              <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {pkg.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2 text-sm text-slate-700">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <span className="font-semibold text-slate-800 block mb-1.5">Interests</span>
                <div className="flex flex-wrap gap-1.5">
                  {pkg.interests.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-800 block mb-1.5">Activities</span>
                <div className="flex flex-wrap gap-1.5">
                  {pkg.activities.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-md text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 h-fit space-y-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                Price per person
              </span>
              <p className="text-3xl font-bold text-emerald-700 mt-1">
                {formatNPR(pkg.pricePerPerson)}
              </p>
            </div>

            <div className="space-y-2 text-sm text-slate-600 border-t border-slate-200 pt-4">
              <div className="flex justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  Duration
                </span>
                <span className="font-semibold text-slate-900">{pkg.durationDays} days</span>
              </div>
              <div className="flex justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  Best Months
                </span>
                <span className="font-medium text-slate-900 text-right">{monthNames}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={!firstAvailableDeparture}
                onClick={() =>
                  navigate(
                    isAuthenticated
                      ? `/book/${pkg.id}?departureId=${firstAvailableDeparture?.id || ''}`
                      : '/login'
                  )
                }
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold rounded-lg text-sm"
              >
                {firstAvailableDeparture ? 'Book now' : 'No seats available'}
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(isAuthenticated ? `/itineraries?packageId=${pkg.id}` : '/login')
                }
                className="w-full py-2.5 px-4 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold rounded-lg text-sm inline-flex items-center justify-center gap-1.5"
              >
                <ListChecks className="w-4 h-4" />
                Build itinerary
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Upcoming Departures</h2>
          {pkg.departures.length === 0 ? (
            <p className="text-sm text-slate-500">No upcoming departures scheduled yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4 font-medium">Start Date</th>
                    <th className="py-2.5 pr-4 font-medium">Capacity</th>
                    <th className="py-2.5 pr-4 font-medium">Seats Left</th>
                    <th className="py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pkg.departures.map((dep) => {
                    const isFull = dep.seatsLeft <= 0;
                    return (
                      <tr key={dep.id}>
                        <td className="py-3 pr-4 font-medium text-slate-900">
                          {formatDate(dep.startDate)}
                        </td>
                        <td className="py-3 pr-4 text-slate-600">{dep.capacity}</td>
                        <td className="py-3 pr-4">
                          {isFull ? (
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                              Full (0 left)
                            </span>
                          ) : (
                            <span
                              className={`font-semibold ${
                                dep.seatsLeft <= 2 ? 'text-amber-600' : 'text-emerald-700'
                              }`}
                            >
                              {dep.seatsLeft} seats left
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            disabled={isFull}
                            onClick={() =>
                              navigate(
                                isAuthenticated
                                  ? `/book/${pkg.id}?departureId=${dep.id}`
                                  : '/login'
                              )
                            }
                            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
                          >
                            {isFull ? 'Sold Out' : 'Book Departure'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
