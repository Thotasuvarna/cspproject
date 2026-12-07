import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Route as RouteIcon } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';
import { useConfirmDialog } from '../../hooks/useConfirm';

const DAYS_LIST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const INITIAL_FORM = {
  routeId: '',
  startingLocation: 'Polepalli',
  destination: '',
  intermediateStops: '',
  distance: '',
  assignedBus: '',
  departureTime: '',
  arrivalTime: '',
  operatingDays: [...DAYS_LIST],
  isActive: true,
};

const RouteManagementPage = () => {
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const { confirmState, askConfirmation, closeConfirmation } = useConfirmDialog();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [routeRes, busRes] = await Promise.all([
        api.get('/routes', { params: { search } }),
        api.get('/buses'),
      ]);
      setRoutes(routeRes.data.data || []);
      setBuses(busRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load routes.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const openCreateModal = () => {
    setEditingRoute(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (route) => {
    setEditingRoute(route);
    setForm({
      routeId: route.routeId,
      startingLocation: route.startingLocation,
      destination: route.destination,
      intermediateStops: (route.intermediateStops || []).join(', '),
      distance: route.distance,
      assignedBus: route.assignedBus?._id || '',
      departureTime: route.departureTime,
      arrivalTime: route.arrivalTime,
      operatingDays: route.operatingDays || [...DAYS_LIST],
      isActive: route.isActive,
    });
    setModalOpen(true);
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      operatingDays: prev.operatingDays.includes(day)
        ? prev.operatingDays.filter((d) => d !== day)
        : [...prev.operatingDays, day],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingRoute) {
        const { data } = await api.put(`/routes/${editingRoute._id}`, form);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/routes', form);
        toast.success(data.message);
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save route.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (route) => {
    askConfirmation({
      title: 'Delete Route',
      message: `Are you sure you want to delete route ${route.routeId} (${route.startingLocation} → ${route.destination})?`,
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/routes/${route._id}`);
          toast.success(data.message);
          closeConfirmation();
          fetchData();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete route.');
          closeConfirmation();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">Route Management</h1>
          <p className="text-sm text-slate-500">
            Manage rural routes, intermediate stops, distances, and assigned buses.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold shadow-xs transition cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Add New Route
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Route ID, starting location, destination, or stop..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Loading routes..." />
        ) : routes.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={RouteIcon} title="No routes found" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Route ID</th>
                  <th className="px-4 py-3.5">Origin → Destination</th>
                  <th className="px-4 py-3.5">Intermediate Stops</th>
                  <th className="px-4 py-3.5">Distance</th>
                  <th className="px-4 py-3.5">Assigned Bus</th>
                  <th className="px-4 py-3.5">Timings</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {routes.map((route) => (
                  <tr key={route._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-bold text-[#B5121B]">{route.routeId}</td>
                    <td className="px-4 py-3.5 font-bold text-[#14213D]">
                      {route.startingLocation} → {route.destination}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 max-w-xs">
                      {(route.intermediateStops || []).join(' • ') || 'Direct'}
                    </td>
                    <td className="px-4 py-3.5 font-medium">{route.distance} km</td>
                    <td className="px-4 py-3.5 text-xs">
                      {route.assignedBus ? (
                        <span className="font-bold text-[#14213D]">
                          {route.assignedBus.busNumber}
                        </span>
                      ) : (
                        <span className="text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-semibold">
                        {route.departureTime} – {route.arrivalTime}
                      </div>
                      <div className="text-slate-500">
                        {(route.operatingDays || []).join(', ')}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(route)}
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(route)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRoute ? `Edit Route (${editingRoute.routeId})` : 'Create New Route'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Route ID *
              </label>
              <input
                type="text"
                required
                placeholder="RT-PLP-06"
                value={form.routeId}
                onChange={(e) => setForm({ ...form, routeId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Distance (km) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.distance}
                onChange={(e) => setForm({ ...form, distance: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Starting Location *
              </label>
              <input
                type="text"
                required
                value={form.startingLocation}
                onChange={(e) => setForm({ ...form, startingLocation: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Destination *
              </label>
              <input
                type="text"
                required
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Departure Time *
              </label>
              <input
                type="text"
                required
                placeholder="06:30 AM"
                value={form.departureTime}
                onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Arrival Time *
              </label>
              <input
                type="text"
                required
                placeholder="07:45 AM"
                value={form.arrivalTime}
                onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Assigned Bus
              </label>
              <select
                value={form.assignedBus}
                onChange={(e) => setForm({ ...form, assignedBus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">-- Unassigned --</option>
                {buses.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.busNumber} ({b.busType})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Intermediate Stops (comma separated)
            </label>
            <input
              type="text"
              placeholder="Polepalli Cross, Tadikonda, Lam, Nallapadu"
              value={form.intermediateStops}
              onChange={(e) => setForm({ ...form, intermediateStops: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Operating Days
            </label>
            <div className="flex flex-wrap gap-2">
              {DAYS_LIST.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    form.operatingDays.includes(day)
                      ? 'bg-[#14213D] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Route'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={closeConfirmation}
      />
    </div>
  );
};

export default RouteManagementPage;
