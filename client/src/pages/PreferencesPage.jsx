import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import api, { getApiErrorMessage, getApiFieldErrors } from '../api/client.js';
import { preferenceSchema } from '../utils/schemas.js';
import {
  ALLOWED_ACTIVITIES,
  ALLOWED_INTERESTS,
  MONTHS,
  TRAVEL_STYLES,
} from '../utils/constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorBanner, LoadingSpinner } from '../components/UiStates.jsx';

export default function PreferencesPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(preferenceSchema),
    defaultValues: {
      budgetMin: 10000,
      budgetMax: 50000,
      durationDays: 5,
      interests: [],
      activities: [],
      travelStyle: 'STANDARD',
      preferredMonth: '',
    },
  });

  const selectedInterests = watch('interests') || [];
  const selectedActivities = watch('activities') || [];

  const loadPreferences = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.get('/preferences');
      if (res.data.preference) {
        const p = res.data.preference;
        reset({
          budgetMin: p.budgetMin,
          budgetMax: p.budgetMax,
          durationDays: p.durationDays,
          interests: p.interests || [],
          activities: p.activities || [],
          travelStyle: p.travelStyle,
          preferredMonth: p.preferredMonth ?? '',
        });
      }
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load preferences'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPreferences();
  }, []);

  const toggleItem = (field, currentList, item) => {
    const next = currentList.includes(item)
      ? currentList.filter((i) => i !== item)
      : [...currentList, item];
    setValue(field, next, { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    try {
      await api.put('/preferences', values);
      showToast('Preferences saved! Fetching your top matches...');
      navigate('/recommendations');
    } catch (err) {
      const fields = getApiFieldErrors(err);
      if (fields) {
        Object.entries(fields).forEach(([k, msg]) => setError(k, { message: msg }));
      }
      showToast(getApiErrorMessage(err, 'Could not save preferences'), 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading your preferences..." />;
  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <ErrorBanner message={loadError} onRetry={loadPreferences} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Travel Preferences</h1>
      <p className="text-sm text-slate-600 mt-1">
        Tell us your budget, duration, interests, and style so we can rank Nepal packages for you.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Minimum Budget (NPR)
            </label>
            <input
              type="number"
              {...register('budgetMin')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            {errors.budgetMin && (
              <p className="text-xs text-red-600 mt-1">{errors.budgetMin.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Maximum Budget (NPR)
            </label>
            <input
              type="number"
              {...register('budgetMax')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            {errors.budgetMax && (
              <p className="text-xs text-red-600 mt-1">{errors.budgetMax.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Duration (Days)
            </label>
            <input
              type="number"
              min="1"
              max="30"
              {...register('durationDays')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            {errors.durationDays && (
              <p className="text-xs text-red-600 mt-1">{errors.durationDays.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Travel Style</label>
            <select
              {...register('travelStyle')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            >
              {TRAVEL_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
            {errors.travelStyle && (
              <p className="text-xs text-red-600 mt-1">{errors.travelStyle.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Preferred Month (Optional)
            </label>
            <select
              {...register('preferredMonth')}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">Any month</option>
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            {errors.preferredMonth && (
              <p className="text-xs text-red-600 mt-1">{errors.preferredMonth.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Interests</label>
          <div className="flex flex-wrap gap-2">
            {ALLOWED_INTERESTS.map((interest) => {
              const active = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleItem('interests', selectedInterests, interest)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Activities</label>
          <div className="flex flex-wrap gap-2">
            {ALLOWED_ACTIVITIES.map((activity) => {
              const active = selectedActivities.includes(activity);
              return (
                <button
                  key={activity}
                  type="button"
                  onClick={() => toggleItem('activities', selectedActivities, activity)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {activity}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Preferences & See Matches'}
          </button>
        </div>
      </form>
    </div>
  );
}
