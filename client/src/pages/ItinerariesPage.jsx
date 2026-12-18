import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Edit2, Calendar } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/client.js';
import { buildItineraryItemSchema, itineraryCreateSchema } from '../utils/schemas.js';
import { useToast } from '../context/ToastContext.jsx';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/UiStates.jsx';

export default function ItinerariesPage() {
  const [searchParams] = useSearchParams();
  const initialPkgId = searchParams.get('packageId') || '';
  const { showToast } = useToast();

  const [itineraries, setItineraries] = useState([]);
  const [packages, setPackages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const createForm = useForm({
    resolver: zodResolver(itineraryCreateSchema),
    defaultValues: { packageId: initialPkgId, title: '' },
  });

  const selectedItinerary = itineraries.find((i) => i.id === selectedId) || null;
  const maxDays = selectedItinerary?.package?.durationDays || 30;

  const itemForm = useForm({
    resolver: zodResolver(buildItineraryItemSchema(maxDays)),
    defaultValues: { dayNumber: 1, title: '', notes: '' },
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [itinRes, pkgRes] = await Promise.all([
        api.get('/itineraries'),
        api.get('/packages?limit=50'),
      ]);
      const list = itinRes.data.itineraries;
      setItineraries(list);
      setPackages(pkgRes.data.packages);
      if (list.length > 0 && !list.some((i) => i.id === selectedId)) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load itineraries'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateItinerary = async (values) => {
    try {
      const res = await api.post('/itineraries', values);
      const created = res.data.itinerary;
      setItineraries((prev) => [created, ...prev]);
      setSelectedId(created.id);
      createForm.reset({ packageId: '', title: '' });
      showToast('Itinerary created');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to create itinerary'), 'error');
    }
  };

  const handleDeleteItinerary = async (id) => {
    try {
      await api.delete(`/itineraries/${id}`);
      setItineraries((prev) => prev.filter((i) => i.id !== id));
      if (selectedId === id) setSelectedId(null);
      showToast('Itinerary deleted');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete itinerary'), 'error');
    }
  };

  const handleSaveItem = async (values) => {
    if (!selectedItinerary) return;
    try {
      if (editingItem) {
        await api.put(`/itineraries/${selectedItinerary.id}/items/${editingItem.id}`, values);
        showToast('Activity updated');
      } else {
        await api.post(`/itineraries/${selectedItinerary.id}/items`, values);
        showToast('Activity added');
      }
      setEditingItem(null);
      itemForm.reset({ dayNumber: 1, title: '', notes: '' });
      const res = await api.get(`/itineraries/${selectedItinerary.id}`);
      setItineraries((prev) =>
        prev.map((i) => (i.id === selectedItinerary.id ? res.data.itinerary : i))
      );
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save activity'), 'error');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!selectedItinerary) return;
    try {
      await api.delete(`/itineraries/${selectedItinerary.id}/items/${itemId}`);
      const res = await api.get(`/itineraries/${selectedItinerary.id}`);
      setItineraries((prev) =>
        prev.map((i) => (i.id === selectedItinerary.id ? res.data.itinerary : i))
      );
      showToast('Activity removed');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to remove activity'), 'error');
    }
  };

  const startEditItem = (item) => {
    setEditingItem(item);
    itemForm.reset({
      dayNumber: item.dayNumber,
      title: item.title,
      notes: item.notes || '',
    });
  };

  if (loading) return <LoadingSpinner label="Loading your itineraries..." />;
  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <ErrorBanner message={error} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Itinerary Builder</h1>
      <p className="text-sm text-slate-600 mt-1">
        Pick a package and organize your day-by-day plan (Day 1 to N).
      </p>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-5">
          <form
            onSubmit={createForm.handleSubmit(handleCreateItinerary)}
            className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
            noValidate
          >
            <h2 className="font-semibold text-sm text-slate-900">New Itinerary</h2>
            <div>
              <select
                {...createForm.register('packageId')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">Select package...</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.durationDays}d)
                  </option>
                ))}
              </select>
              {createForm.formState.errors.packageId && (
                <p className="text-xs text-red-600 mt-1">
                  {createForm.formState.errors.packageId.message}
                </p>
              )}
            </div>
            <div>
              <input
                type="text"
                placeholder="Itinerary title (e.g. Autumn Pokhara)"
                {...createForm.register('title')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              {createForm.formState.errors.title && (
                <p className="text-xs text-red-600 mt-1">
                  {createForm.formState.errors.title.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={createForm.formState.isSubmitting}
              className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Create Itinerary
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <h2 className="font-semibold text-sm text-slate-900 mb-2">Your Itineraries</h2>
            {itineraries.length === 0 ? (
              <p className="text-xs text-slate-500">No itineraries yet. Create one above.</p>
            ) : (
              itineraries.map((itin) => (
                <div
                  key={itin.id}
                  onClick={() => {
                    setSelectedId(itin.id);
                    setEditingItem(null);
                  }}
                  className={`p-3 rounded-lg border cursor-pointer flex items-start justify-between gap-2 ${
                    selectedId === itin.id
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{itin.title}</p>
                    <p className="text-xs text-slate-500">
                      {itin.package?.title} • {itin.package?.durationDays} days
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteItinerary(itin.id);
                    }}
                    className="text-slate-400 hover:text-red-600 p-1"
                    aria-label="Delete itinerary"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {!selectedItinerary ? (
            <EmptyState
              title="Select or create an itinerary"
              description="Choose an itinerary on the left to add and organize day-by-day activities."
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{selectedItinerary.title}</h2>
                <p className="text-sm text-slate-500">
                  {selectedItinerary.package?.title} ({selectedItinerary.package?.durationDays} days)
                </p>
              </div>

              <form
                onSubmit={itemForm.handleSubmit(handleSaveItem)}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                noValidate
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {editingItem ? 'Edit Activity' : 'Add Day Activity'}
                  </h3>
                  {editingItem && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        itemForm.reset({ dayNumber: 1, title: '', notes: '' });
                      }}
                      className="text-xs text-slate-500 hover:underline"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      Day (1–{maxDays})
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={maxDays}
                      {...itemForm.register('dayNumber')}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    />
                    {itemForm.formState.errors.dayNumber && (
                      <p className="text-xs text-red-600 mt-1">
                        {itemForm.formState.errors.dayNumber.message}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs text-slate-600 mb-1">Activity Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Morning hike to Sarangkot"
                      {...itemForm.register('title')}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    />
                    {itemForm.formState.errors.title && (
                      <p className="text-xs text-red-600 mt-1">
                        {itemForm.formState.errors.title.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Optional notes (max 300 chars)"
                    {...itemForm.register('notes')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                  {itemForm.formState.errors.notes && (
                    <p className="text-xs text-red-600 mt-1">
                      {itemForm.formState.errors.notes.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={itemForm.formState.isSubmitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
                >
                  {editingItem ? 'Update Activity' : 'Add to Day'}
                </button>
              </form>

              <div className="space-y-4">
                {Array.from({ length: maxDays }, (_, idx) => idx + 1).map((day) => {
                  const dayItems = (selectedItinerary.items || []).filter(
                    (item) => item.dayNumber === day
                  );
                  return (
                    <div key={day} className="border border-slate-200 rounded-xl p-4">
                      <div className="flex items-center gap-2 font-semibold text-sm text-slate-800 mb-2">
                        <Calendar className="w-4 h-4 text-emerald-600" />
                        Day {day}
                      </div>
                      {dayItems.length === 0 ? (
                        <p className="text-xs text-slate-400">No activities planned for Day {day}.</p>
                      ) : (
                        <ul className="space-y-2">
                          {dayItems.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-start justify-between gap-3 bg-slate-50 rounded-lg p-3"
                            >
                              <div>
                                <p className="text-sm font-medium text-slate-900">{item.title}</p>
                                {item.notes && (
                                  <p className="text-xs text-slate-600 mt-0.5">{item.notes}</p>
                                )}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditItem(item)}
                                  className="p-1.5 text-slate-500 hover:text-emerald-700"
                                  aria-label="Edit activity"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="p-1.5 text-slate-500 hover:text-red-600"
                                  aria-label="Delete activity"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
