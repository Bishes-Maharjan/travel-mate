import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import api, { getApiErrorMessage, getApiFieldErrors } from '../api/client.js';
import { bookingSchema } from '../utils/schemas.js';
import { formatDate, formatNPR } from '../utils/constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorBanner, LoadingSpinner, StatusBadge } from '../components/UiStates.jsx';

export default function BookPackagePage() {
  const { packageId } = useParams();
  const [searchParams] = useSearchParams();
  const initialDepId = searchParams.get('departureId') || '';
  const { showToast } = useToast();

  const [pkg, setPkg] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      departureId: initialDepId,
      travelers: 1,
      contactPhone: '',
      notes: '',
      itineraryId: '',
    },
  });

  const travelersCount = Number(watch('travelers')) || 1;
  const selectedDepId = Number(watch('departureId'));

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pkgRes, itinRes] = await Promise.all([
        api.get(`/packages/${packageId}`),
        api.get('/itineraries'),
      ]);
      setPkg(pkgRes.data.package);
      setItineraries(
        itinRes.data.itineraries.filter((i) => i.packageId === Number(packageId))
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load booking details'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [packageId]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const payload = {
        departureId: values.departureId,
        travelers: values.travelers,
        contactPhone: values.contactPhone,
        notes: values.notes || undefined,
        itineraryId: values.itineraryId || undefined,
      };
      const res = await api.post('/bookings', payload);
      setConfirmedBooking(res.data.booking);
      showToast('Booking submitted successfully!');
    } catch (err) {
      const fields = getApiFieldErrors(err);
      if (fields) {
        Object.entries(fields).forEach(([k, msg]) => setFieldError(k, { message: msg }));
      }
      const msg = getApiErrorMessage(err, 'Booking failed');
      setServerError(msg);
      showToast(msg, 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Preparing booking form..." />;
  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <ErrorBanner message={error} onRetry={loadData} />
      </div>
    );
  }
  if (!pkg) return null;

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-emerald-200 rounded-2xl p-6 sm:p-8 text-center shadow-xs">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h1 className="text-2xl font-bold text-slate-900 mt-4">Booking Received!</h1>
          <p className="text-sm text-slate-600 mt-1">
            Your seats have been reserved. An admin will confirm your booking shortly.
          </p>

          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Booking ID</span>
              <span className="font-semibold">#{confirmedBooking.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Package</span>
              <span className="font-semibold">{pkg.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Departure</span>
              <span className="font-semibold">
                {formatDate(confirmedBooking.departure?.startDate)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Travelers</span>
              <span className="font-semibold">{confirmedBooking.travelers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Price</span>
              <span className="font-bold text-emerald-700">
                {formatNPR(confirmedBooking.totalPrice)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Status</span>
              <StatusBadge status={confirmedBooking.status} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/bookings"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
            >
              Go to My Bookings
            </Link>
            <Link
              to="/packages"
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg"
            >
              Browse More Packages
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const availableDepartures = pkg.departures.filter((d) => d.seatsLeft > 0);
  const selectedDep = pkg.departures.find((d) => d.id === selectedDepId);
  const liveTotal = pkg.pricePerPerson * Math.max(1, Math.min(10, travelersCount));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to={`/packages/${pkg.id}`} className="text-sm text-emerald-700 font-medium hover:underline">
        &larr; Back to {pkg.title}
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">Book Your Trip</h1>
      <p className="text-sm text-slate-600 mt-1">
        {pkg.title} • {formatNPR(pkg.pricePerPerson)} per person
      </p>

      {serverError && (
        <div className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs"
        noValidate
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Select Departure
          </label>
          <select
            {...register('departureId')}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">Choose a departure date...</option>
            {availableDepartures.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {formatDate(dep.startDate)} — {dep.seatsLeft} seats left
              </option>
            ))}
          </select>
          {errors.departureId && (
            <p className="text-xs text-red-600 mt-1">{errors.departureId.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Number of Travelers (1–10)
            </label>
            <input
              type="number"
              min="1"
              max="10"
              {...register('travelers')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            {selectedDep && travelersCount > selectedDep.seatsLeft && (
              <p className="text-xs text-amber-600 mt-1">
                Only {selectedDep.seatsLeft} seats remain on this departure.
              </p>
            )}
            {errors.travelers && (
              <p className="text-xs text-red-600 mt-1">{errors.travelers.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Contact Phone (Nepal Mobile)
            </label>
            <input
              type="tel"
              placeholder="9841234567 or +9779841234567"
              {...register('contactPhone')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            {errors.contactPhone && (
              <p className="text-xs text-red-600 mt-1">{errors.contactPhone.message}</p>
            )}
          </div>
        </div>

        {itineraries.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Attach Saved Itinerary (Optional)
            </label>
            <select
              {...register('itineraryId')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">None</option>
              {itineraries.map((itin) => (
                <option key={itin.id} value={itin.id}>
                  {itin.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Special Notes (Optional)
          </label>
          <textarea
            rows={3}
            placeholder="Dietary requirements, pickup preferences, etc."
            {...register('notes')}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
          />
          {errors.notes && <p className="text-xs text-red-600 mt-1">{errors.notes.message}</p>}
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-emerald-700 font-semibold">
              Estimated Total
            </p>
            <p className="text-xs text-emerald-800">
              {formatNPR(pkg.pricePerPerson)} × {travelersCount} traveler{travelersCount === 1 ? '' : 's'}
            </p>
          </div>
          <p className="text-2xl font-bold text-emerald-800">{formatNPR(liveTotal)}</p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || availableDepartures.length === 0}
          className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm disabled:opacity-60"
        >
          {isSubmitting ? 'Reserving seats...' : 'Confirm & Book Now'}
        </button>
      </form>
    </div>
  );
}
