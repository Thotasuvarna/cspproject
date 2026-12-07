import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, CalendarClock } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';
import { useConfirmDialog } from '../../hooks/useConfirm';

const INITIAL_FORM = {
  bus: '',
  route: '',
  startingPoint: '',
  destination: '',
  departureTime: '',
  arrivalTime: '',
  serviceStatus: 'On Time',
  remarks: '',
  isAvailable: true,
};

const TimetableManagementPage = () => {
  const [timetables, setTimetables] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const { confirmState, askConfirmation, closeConfirmation } = useConfirmDialog();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ttRes, busRes, routeRes] = await Promise.all([
        api.get('/timetables', { params: { search, status: statusFilter } }),
        api.get('/buses'),
        api.get('/routes'),
      ]);
      setTimetables(ttRes.data.data || []);
      setBuses(busRes.data.data || []);
      setRoutes(routeRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load timetables.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleRouteSelect = (routeId) => {
    const selected = routes.find((r) => r._id === routeId);
    setForm((prev) => ({
      ...prev,
      route: routeId,
      startingPoint: selected ? selected.startingLocation : prev.startingPoint,
      destination: selected ? selected.destination : prev.destination,
      departureTime: selected ? selected.departureTime : prev.departureTime,
      arrivalTime: selected ? selected.arrivalTime : prev.arrivalTime,
    }));
  };

  const openCreateModal = () => {
    const firstRoute = routes[0];
    setEditingEntry(null);
    setForm({
      ...INITIAL_FORM,
      bus: buses[0]?._id || '',
      route: firstRoute?._id || '',
      startingPoint: firstRoute?.startingLocation || 'Polepalli',
      destination: firstRoute?.destination || 'Guntur',
      departureTime: firstRoute?.departureTime || '06:00 AM',
      arrivalTime: firstRoute?.arrivalTime || '07:10 AM',
    });
    setModalOpen(true);
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setForm({
      bus: entry.bus?._id || '',
      route: entry.route?._id || '',
      startingPoint: entry.startingPoint,
      destination: entry.destination,
      departureTime: entry.departureTime,
      arrivalTime: entry.arrivalTime,
      serviceStatus: entry.serviceStatus,
      remarks: entry.remarks || '',
      isAvailable: entry.isAvailable,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingEntry) {
        const { data } = await api.put(`/timetables/${editingEntry._id}`, form);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/timetables', form);
        toast.success(data.message);
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save timetable entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (entry) => {
    askConfirmation({
      title: 'Delete Timetable Schedule',
      message: `Remove ${entry.busNumber} (${entry.startingPoint} → ${entry.destination} at ${entry.departureTime}) from the passenger timetable?`,
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/timetables/${entry._id}`);
          toast.success(data.message);
          closeConfirmation();
          fetchData();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete timetable.');
          closeConfirmation();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">Timetable Management</h1>
          <p className="text-sm text-slate-500">
            Updates to schedules and service statuses immediately reflect in the public Passenger Portal.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold shadow-xs transition cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Add Bus Schedule
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by bus number, origin, destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'On Time', 'Delayed', 'Cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#14213D] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Loading timetables..." />
        ) : timetables.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={CalendarClock} title="No timetable entries found" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Bus Number</th>
                  <th className="px-4 py-3.5">Starting Point</th>
                  <th className="px-4 py-3.5">Destination</th>
                  <th className="px-4 py-3.5">Departure</th>
                  <th className="px-4 py-3.5">Arrival</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {timetables.map((tt) => (
                  <tr key={tt._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-bold text-[#14213D]">{tt.busNumber}</td>
                    <td className="px-4 py-3.5">{tt.startingPoint}</td>
                    <td className="px-4 py-3.5">{tt.destination}</td>
                    <td className="px-4 py-3.5 font-semibold">{tt.departureTime}</td>
                    <td className="px-4 py-3.5">{tt.arrivalTime}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={tt.serviceStatus} />
                      {tt.remarks && (
                        <div className="text-[11px] text-slate-500 mt-1 max-w-xs">
                          {tt.remarks}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(tt)}
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(tt)}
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
        title={editingEntry ? `Edit Schedule (${editingEntry.busNumber})` : 'Add Bus Schedule'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Bus *</label>
              <select
                required
                value={form.bus}
                onChange={(e) => setForm({ ...form, bus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">-- Select Bus --</option>
                {buses.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.busNumber} ({b.busType})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Route *</label>
              <select
                required
                value={form.route}
                onChange={(e) => handleRouteSelect(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">-- Select Route --</option>
                {routes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.routeId}: {r.startingLocation} → {r.destination}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Starting Point *
              </label>
              <input
                type="text"
                required
                value={form.startingPoint}
                onChange={(e) => setForm({ ...form, startingPoint: e.target.value })}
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
                value={form.arrivalTime}
                onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Service Status *
              </label>
              <select
                value={form.serviceStatus}
                onChange={(e) => setForm({ ...form, serviceStatus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {['On Time', 'Delayed', 'Cancelled'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center pt-5">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  className="rounded border-slate-300 text-[#B5121B]"
                />
                Service Available to Public
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Public Remarks (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g., Delayed by 15 mins due to traffic"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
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
              {saving ? 'Saving...' : 'Save Schedule'}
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

export default TimetableManagementPage;
