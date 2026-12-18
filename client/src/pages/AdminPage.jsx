import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Edit2, Calendar } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/client.js';
import {
  adminDepartureSchema,
  adminDestinationSchema,
  adminPackageSchema,
} from '../utils/schemas.js';
import {
  ALLOWED_ACTIVITIES,
  ALLOWED_INTERESTS,
  DESTINATION_CATEGORIES,
  MONTHS,
  TRAVEL_STYLES,
  formatDate,
  formatNPR,
} from '../utils/constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorBanner, LoadingSpinner, StatusBadge } from '../components/UiStates.jsx';

export default function AdminPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingFilter, setBookingFilter] = useState('');
  const [users, setUsers] = useState([]);

  const [editingDest, setEditingDest] = useState(null);
  const [editingPkg, setEditingPkg] = useState(null);
  const [depTargetPkg, setDepTargetPkg] = useState(null);

  const destForm = useForm({
    resolver: zodResolver(adminDestinationSchema),
    defaultValues: {
      name: '',
      description: '',
      category: 'NATURE',
      region: '',
      activities: ['Hiking'],
      imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
      isActive: true,
    },
  });

  const pkgForm = useForm({
    resolver: zodResolver(adminPackageSchema),
    defaultValues: {
      destinationId: '',
      title: '',
      description: '',
      pricePerPerson: 20000,
      durationDays: 3,
      inclusionsText: 'Hotel stay, Breakfast, Local guide',
      interests: ['Mountain Views'],
      activities: ['Hiking'],
      travelStyle: 'STANDARD',
      seasonMonths: [3, 4, 10, 11],
      isActive: true,
    },
  });

  const depForm = useForm({
    resolver: zodResolver(adminDepartureSchema),
    defaultValues: { startDate: '', capacity: 10 },
  });

  const loadAll = async (statusFilter = bookingFilter) => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, destRes, pkgRes, bookRes, userRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/destinations'),
        api.get('/admin/packages'),
        api.get('/admin/bookings', { params: statusFilter ? { status: statusFilter } : {} }),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.stats);
      setDestinations(destRes.data.destinations);
      setPackages(pkgRes.data.packages);
      setBookings(bookRes.data.bookings);
      setUsers(userRes.data.users);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBookingFilterChange = async (status) => {
    setBookingFilter(status);
    try {
      const res = await api.get('/admin/bookings', { params: status ? { status } : {} });
      setBookings(res.data.bookings);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to filter bookings'), 'error');
    }
  };

  const handleBookingStatus = async (id, status) => {
    try {
      await api.patch(`/admin/bookings/${id}/status`, { status });
      showToast(`Booking #${id} marked ${status}`);
      loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update booking status'), 'error');
    }
  };

  const handleToggleUser = async (user) => {
    try {
      await api.patch(`/admin/users/${user.id}/active`, { isActive: !user.isActive });
      showToast(`${user.name} ${!user.isActive ? 'activated' : 'deactivated'}`);
      loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update user'), 'error');
    }
  };

  const toggleMulti = (form, field, val) => {
    const cur = form.watch(field) || [];
    const next = cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val];
    form.setValue(field, next, { shouldValidate: true });
  };

  const onSaveDestination = async (values) => {
    try {
      if (editingDest) {
        await api.put(`/admin/destinations/${editingDest.id}`, values);
        showToast('Destination updated');
      } else {
        await api.post('/admin/destinations', values);
        showToast('Destination created');
      }
      setEditingDest(null);
      destForm.reset();
      loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save destination'), 'error');
    }
  };

  const onDeactivateDestination = async (id) => {
    try {
      await api.delete(`/admin/destinations/${id}`);
      showToast('Destination deactivated');
      loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to deactivate destination'), 'error');
    }
  };

  const onSavePackage = async (values) => {
    const inclusions = values.inclusionsText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      destinationId: values.destinationId,
      title: values.title,
      description: values.description,
      pricePerPerson: values.pricePerPerson,
      durationDays: values.durationDays,
      inclusions,
      interests: values.interests,
      activities: values.activities,
      travelStyle: values.travelStyle,
      seasonMonths: values.seasonMonths,
      isActive: values.isActive,
    };
    try {
      if (editingPkg) {
        await api.put(`/admin/packages/${editingPkg.id}`, payload);
        showToast('Package updated');
      } else {
        await api.post('/admin/packages', payload);
        showToast('Package created');
      }
      setEditingPkg(null);
      pkgForm.reset();
      loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save package'), 'error');
    }
  };

  const onDeactivatePackage = async (id) => {
    try {
      await api.delete(`/admin/packages/${id}`);
      showToast('Package deactivated');
      loadAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to deactivate package'), 'error');
    }
  };

  const onAddDeparture = async (values) => {
    if (!depTargetPkg) return;
    try {
      await api.post(`/admin/packages/${depTargetPkg.id}/departures`, values);
      showToast('Departure added');
      depForm.reset({ startDate: '', capacity: 10 });
      const res = await api.get('/admin/packages');
      setPackages(res.data.packages);
      setDepTargetPkg(res.data.packages.find((p) => p.id === depTargetPkg.id) || null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add departure'), 'error');
    }
  };

  const onDeleteDeparture = async (pkgId, depId) => {
    try {
      await api.delete(`/admin/packages/${pkgId}/departures/${depId}`);
      showToast('Departure deleted');
      const res = await api.get('/admin/packages');
      setPackages(res.data.packages);
      setDepTargetPkg(res.data.packages.find((p) => p.id === pkgId) || null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete departure'), 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading Admin Console..." />;
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <ErrorBanner message={error} onRetry={loadAll} />
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'destinations', label: `Destinations (${destinations.length})` },
    { id: 'packages', label: `Packages (${packages.length})` },
    { id: 'bookings', label: `Bookings (${bookings.length})` },
    { id: 'users', label: `Users (${users.length})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Admin Console</h1>
      <p className="text-sm text-slate-600 mt-1">
        Manage Nepal destinations, packages, departures, traveler bookings, and user accounts.
      </p>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              tab === t.id
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && stats && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs uppercase text-slate-500 font-semibold">Active Destinations</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stats.destinations}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs uppercase text-slate-500 font-semibold">Active Packages</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stats.packages}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs uppercase text-slate-500 font-semibold">Registered Users</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stats.users}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs uppercase text-slate-500 font-semibold">Bookings</p>
            <p className="text-3xl font-bold text-emerald-700 mt-2">{stats.bookings.total}</p>
            <p className="text-xs text-slate-500 mt-1">
              {stats.bookings.pending} pending • {stats.bookings.confirmed} confirmed •{' '}
              {stats.bookings.cancelled} cancelled
            </p>
          </div>
        </div>
      )}

      {tab === 'destinations' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={destForm.handleSubmit(onSaveDestination)}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
            noValidate
          >
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-slate-900">
                {editingDest ? 'Edit Destination' : 'Add Destination'}
              </h2>
              {editingDest && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDest(null);
                    destForm.reset();
                  }}
                  className="text-xs text-slate-500 hover:underline"
                >
                  Cancel
                </button>
              )}
            </div>

            <input
              placeholder="Name"
              {...destForm.register('name')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            {destForm.formState.errors.name && (
              <p className="text-xs text-red-600">{destForm.formState.errors.name.message}</p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <select
                {...destForm.register('category')}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {DESTINATION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                placeholder="Region (e.g. Gandaki)"
                {...destForm.register('region')}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <input
              placeholder="Image URL"
              {...destForm.register('imageUrl')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <textarea
              rows={3}
              placeholder="Description"
              {...destForm.register('description')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />

            <div>
              <p className="text-xs font-medium text-slate-600 mb-1">Activities</p>
              <div className="flex flex-wrap gap-1.5">
                {ALLOWED_ACTIVITIES.map((act) => {
                  const active = (destForm.watch('activities') || []).includes(act);
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() => toggleMulti(destForm, 'activities', act)}
                      className={`px-2 py-1 rounded text-xs border ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-600 border-slate-300'
                      }`}
                    >
                      {act}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" {...destForm.register('isActive')} />
              Active
            </label>

            <button
              type="submit"
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
            >
              {editingDest ? 'Update Destination' : 'Create Destination'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3 font-medium">Destination</th>
                  <th className="p-3 font-medium">Category</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {destinations.map((d) => (
                  <tr key={d.id}>
                    <td className="p-3">
                      <p className="font-semibold text-slate-900">{d.name}</p>
                      <p className="text-xs text-slate-500">{d.region}</p>
                    </td>
                    <td className="p-3 text-xs">{d.category}</td>
                    <td className="p-3">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          d.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {d.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDest(d);
                          destForm.reset(d);
                        }}
                        className="p-1.5 text-slate-500 hover:text-emerald-700"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {d.isActive && (
                        <button
                          type="button"
                          onClick={() => onDeactivateDestination(d.id)}
                          className="p-1.5 text-slate-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'packages' && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={pkgForm.handleSubmit(onSavePackage)}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
              noValidate
            >
              <div className="flex justify-between items-center">
                <h2 className="font-semibold text-slate-900">
                  {editingPkg ? 'Edit Package' : 'Add Package'}
                </h2>
                {editingPkg && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPkg(null);
                      pkgForm.reset();
                    }}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <select
                {...pkgForm.register('destinationId')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">Select destination...</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <input
                placeholder="Package title"
                {...pkgForm.register('title')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  placeholder="NPR Price"
                  {...pkgForm.register('pricePerPerson')}
                  className="px-2.5 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  placeholder="Days"
                  {...pkgForm.register('durationDays')}
                  className="px-2.5 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <select
                  {...pkgForm.register('travelStyle')}
                  className="px-2 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  {TRAVEL_STYLES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={2}
                placeholder="Description"
                {...pkgForm.register('description')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <textarea
                rows={2}
                placeholder="Inclusions (comma separated)"
                {...pkgForm.register('inclusionsText')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />

              <div>
                <p className="text-xs font-medium text-slate-600 mb-1">Interests</p>
                <div className="flex flex-wrap gap-1">
                  {ALLOWED_INTERESTS.map((item) => {
                    const active = (pkgForm.watch('interests') || []).includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleMulti(pkgForm, 'interests', item)}
                        className={`px-2 py-0.5 rounded text-xs border ${
                          active
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-600 border-slate-300'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-600 mb-1">Season Months</p>
                <div className="flex flex-wrap gap-1">
                  {MONTHS.map((m) => {
                    const active = (pkgForm.watch('seasonMonths') || []).includes(m.value);
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => toggleMulti(pkgForm, 'seasonMonths', m.value)}
                        className={`px-2 py-0.5 rounded text-xs border ${
                          active
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-600 border-slate-300'
                        }`}
                      >
                        {m.label.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" {...pkgForm.register('isActive')} />
                Active
              </label>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
              >
                {editingPkg ? 'Update Package' : 'Create Package'}
              </button>
            </form>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="p-3 font-medium">Package</th>
                      <th className="p-3 font-medium">Price / Days</th>
                      <th className="p-3 font-medium">Departures</th>
                      <th className="p-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {packages.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3">
                          <p className="font-semibold text-slate-900">{p.title}</p>
                          <p className="text-xs text-slate-500">
                            {p.destination?.name} • {p.travelStyle}{' '}
                            {!p.isActive && '• (Inactive)'}
                          </p>
                        </td>
                        <td className="p-3 text-xs">
                          <span className="font-semibold text-emerald-700">
                            {formatNPR(p.pricePerPerson)}
                          </span>
                          <br />
                          {p.durationDays} days
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setDepTargetPkg(p)}
                            className="px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-md inline-flex items-center gap-1"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            Manage ({p.departures.length})
                          </button>
                        </td>
                        <td className="p-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPkg(p);
                              pkgForm.reset({
                                ...p,
                                inclusionsText: (p.inclusions || []).join(', '),
                              });
                            }}
                            className="p-1.5 text-slate-500 hover:text-emerald-700"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {p.isActive && (
                            <button
                              type="button"
                              onClick={() => onDeactivatePackage(p.id)}
                              className="p-1.5 text-slate-500 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {depTargetPkg && (
                <div className="bg-white border border-emerald-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-slate-900">
                      Departures for {depTargetPkg.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setDepTargetPkg(null)}
                      className="text-xs text-slate-500 hover:underline"
                    >
                      Close
                    </button>
                  </div>

                  <form
                    onSubmit={depForm.handleSubmit(onAddDeparture)}
                    className="flex flex-wrap gap-2 mb-4"
                  >
                    <input
                      type="date"
                      {...depForm.register('startDate')}
                      className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      min="1"
                      max="100"
                      placeholder="Capacity"
                      {...depForm.register('capacity')}
                      className="w-28 px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Add Departure
                    </button>
                  </form>

                  <div className="space-y-2">
                    {depTargetPkg.departures.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between text-sm bg-slate-50 p-2.5 rounded-lg"
                      >
                        <span>
                          {formatDate(d.startDate)} — Booked {d.booked}/{d.capacity} ({d.seatsLeft} left)
                        </span>
                        <button
                          type="button"
                          disabled={d.booked > 0}
                          onClick={() => onDeleteDeparture(depTargetPkg.id, d.id)}
                          className="text-xs text-red-600 disabled:text-slate-400"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">Filter status:</span>
            {['', 'PENDING', 'CONFIRMED', 'CANCELLED'].map((s) => (
              <button
                key={s || 'ALL'}
                type="button"
                onClick={() => handleBookingFilterChange(s)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                  bookingFilter === s
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {s || 'All'}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3 font-medium">ID</th>
                  <th className="p-3 font-medium">Traveler</th>
                  <th className="p-3 font-medium">Package &amp; Date</th>
                  <th className="p-3 font-medium">Total</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-3 font-semibold">#{b.id}</td>
                    <td className="p-3">
                      <p className="font-medium text-slate-900">{b.user?.name}</p>
                      <p className="text-xs text-slate-500">{b.contactPhone}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-slate-900">{b.departure?.package?.title}</p>
                      <p className="text-xs text-slate-500">
                        {formatDate(b.departure?.startDate)} • {b.travelers} pax
                      </p>
                    </td>
                    <td className="p-3 font-semibold text-emerald-700">
                      {formatNPR(b.totalPrice)}
                    </td>
                    <td className="p-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="p-3 text-right space-x-2">
                      {b.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => handleBookingStatus(b.id, 'CONFIRMED')}
                          className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded-md"
                        >
                          Confirm
                        </button>
                      )}
                      {b.status !== 'CANCELLED' && (
                        <button
                          type="button"
                          onClick={() => handleBookingStatus(b.id, 'CANCELLED')}
                          className="px-2.5 py-1 text-xs font-semibold bg-red-50 text-red-700 border border-red-200 rounded-md"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3 font-medium">User</th>
                <th className="p-3 font-medium">Role</th>
                <th className="p-3 font-medium">Bookings</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-3">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="p-3 text-xs font-semibold">{u.role}</td>
                  <td className="p-3 text-xs">{u._count?.bookings ?? 0}</td>
                  <td className="p-3">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        u.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleUser(u)}
                      className="px-3 py-1 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
