import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Phone } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/client.js';
import { formatDate, formatNPR } from '../utils/constants.js';
import { useToast } from '../context/ToastContext.jsx';
import {
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  StatusBadge,
} from '../components/UiStates.jsx';

export default function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/bookings');
      setBookings(res.data.bookings);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load bookings'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await api.patch(`/bookings/${cancelTarget.id}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b.id === cancelTarget.id ? res.data.booking : b))
      );
      showToast('Booking cancelled and seats restored.');
      setCancelTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not cancel booking'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-600 mt-1">Track your trip reservations and status.</p>
        </div>
        <Link
          to="/packages"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
        >
          Book a Trip
        </Link>
      </div>

      {loading && <LoadingSpinner label="Loading your bookings..." />}
      {error && <ErrorBanner message={error} onRetry={loadBookings} />}

      {!loading && !error && bookings.length === 0 && (
        <EmptyState
          title="No bookings yet"
          description="Explore our Nepal packages and reserve your next adventure."
          action={
            <Link
              to="/packages"
              className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg"
            >
              Browse Packages
            </Link>
          }
        />
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((b) => {
            const pkg = b.departure?.package;
            const canCancel =
              b.status !== 'CANCELLED' &&
              new Date(b.departure?.startDate).getTime() > Date.now();

            return (
              <div
                key={b.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-400">#{b.id}</span>
                    <StatusBadge status={b.status} />
                    <span className="text-xs text-slate-500">
                      Booked {formatDate(b.createdAt)}
                    </span>
                  </div>

                  <Link
                    to={`/packages/${pkg?.id}`}
                    className="text-lg font-bold text-slate-900 hover:text-emerald-700 block"
                  >
                    {pkg?.title}
                  </Link>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Departure: {formatDate(b.departure?.startDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {b.travelers} traveler{b.travelers === 1 ? '' : 's'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" />
                      {b.contactPhone}
                    </span>
                  </div>
                  {b.itinerary && (
                    <p className="text-xs text-emerald-700">
                      Itinerary: {b.itinerary.title}
                    </p>
                  )}
                  {b.notes && <p className="text-xs text-slate-500">Notes: {b.notes}</p>}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                  <p className="text-lg font-bold text-emerald-700">{formatNPR(b.totalPrice)}</p>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel this booking?"
        message={`This will cancel booking #${cancelTarget?.id} and release ${cancelTarget?.travelers} seat(s) back to the departure.`}
        confirmLabel="Yes, cancel booking"
        danger
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
