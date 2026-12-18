import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Sparkles, CalendarCheck, ArrowRight } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/client.js';
import PackageCard from '../components/PackageCard.jsx';
import { ErrorBanner, LoadingSpinner } from '../components/UiStates.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeatured = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/packages?limit=6&page=1');
      setPackages(res.data.packages);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load featured packages'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatured();
  }, []);

  return (
    <div>
      <section className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Explore Nepal with Transparent Pricing
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold mt-4 leading-tight">
              Plan your Nepal journey, matched to your budget and pace.
            </h1>
            <p className="mt-4 text-emerald-100 text-base sm:text-lg">
              Save your travel preferences, see ranked packages with a transparent score breakdown,
              build a day-by-day itinerary, and book verified departures in NPR.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/packages"
                className="px-6 py-3 bg-white text-emerald-800 font-semibold rounded-lg hover:bg-emerald-50 inline-flex items-center gap-2"
              >
                Browse Packages
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={isAuthenticated ? '/recommendations' : '/register'}
                className="px-6 py-3 bg-emerald-600/60 border border-white/30 text-white font-semibold rounded-lg hover:bg-emerald-600"
              >
                {isAuthenticated ? 'View My Matches' : 'Get Personalized Matches'}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-14">
            <div className="bg-white/10 backdrop-blur-xs rounded-xl p-5 border border-white/15">
              <Compass className="w-6 h-6 text-emerald-200" />
              <h3 className="font-semibold mt-3">Smart Match Breakdown</h3>
              <p className="text-sm text-emerald-100 mt-1">
                See exactly how budget, duration, interests, style, and season shape each score.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-xl p-5 border border-white/15">
              <CalendarCheck className="w-6 h-6 text-emerald-200" />
              <h3 className="font-semibold mt-3">Live Seat Availability</h3>
              <p className="text-sm text-emerald-100 mt-1">
                Atomic departure reservations prevent overbooking and show real-time seats left.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-xl p-5 border border-white/15">
              <Sparkles className="w-6 h-6 text-emerald-200" />
              <h3 className="font-semibold mt-3">Day-by-Day Itineraries</h3>
              <p className="text-sm text-emerald-100 mt-1">
                Organize activities for every day of your chosen package and attach them to bookings.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Nepal Packages</h2>
            <p className="text-sm text-slate-600 mt-1">Curated trips across the Himalayas, hills, and plains</p>
          </div>
          <Link
            to="/packages"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && <LoadingSpinner label="Loading featured packages..." />}
        {error && <ErrorBanner message={error} onRetry={loadFeatured} />}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
