import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Bus } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';
import { useConfirmDialog } from '../../hooks/useConfirm';

const INITIAL_FORM = {
  busNumber: '',
  registrationNumber: '',
  busType: 'Palle Velugu',
  route: '',
  driverName: '',
  conductorName: '',
  registrationDate: '',
  currentStatus: 'Active',
  seatingCapacity: 48,
};

const BusManagementPage = () => {
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const { confirmState, askConfirmation, closeConfirmation } = useConfirmDialog();

  const fetchBuses = useCallback(async () => {
    setLoading(true);
    try {
      const [busRes, routeRes] = await Promise.all([
        api.get('/buses', { params: { search, status: statusFilter } }),
        api.get('/routes'),
      ]);
      setBuses(busRes.data.data || []);
      setRoutes(routeRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch buses.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBuses();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchBuses]);

  const openCreateModal = () => {
    setEditingBus(null);
    setForm({
      ...INITIAL_FORM,
      registrationDate: new Date().toISOString().split('T')[0],
    });
    setModalOpen(true);
  };

  const openEditModal = (bus) => {
    setEditingBus(bus);
    setForm({
      busNumber: bus.busNumber || '',
      registrationNumber: bus.registrationNumber || '',
      busType: bus.busType || 'Palle Velugu',
      route: bus.route?._id || '',
      driverName: bus.driverName || '',
      conductorName: bus.conductorName || '',
      registrationDate: bus.registrationDate
        ? new Date(bus.registrationDate).toISOString().split('T')[0]
        : '',
      currentStatus: bus.currentStatus || 'Active',
      seatingCapacity: bus.seatingCapacity || 48,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingBus) {
        const { data } = await api.put(`/buses/${editingBus._id}`, form);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/buses', form);
        toast.success(data.message);
      }
      setModalOpen(false);
      fetchBuses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save bus record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (bus) => {
    askConfirmation({
      title: 'Delete Bus Record',
      message: `Are you sure you want to delete bus ${bus.busNumber}? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/buses/${bus._id}`);
          toast.success(data.message);
          closeConfirmation();
          fetchBuses();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete bus.');
          closeConfirmation();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">Bus Fleet Management</h1>
          <p className="text-sm text-slate-500">
            Add, edit, search, and monitor APSRTC buses operating from Polepalli sub-depot.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold shadow-xs transition cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Add New Bus
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by bus number, registration, driver, or conductor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Active', 'Under Maintenance', 'Breakdown', 'Inactive'].map((st) => (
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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Loading bus fleet..." />
        ) : buses.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Bus} title="No buses found" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Bus Number</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Assigned Route</th>
                  <th className="px-4 py-3.5">Driver / Conductor</th>
                  <th className="px-4 py-3.5">Reg. Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {buses.map((bus) => (
                  <tr key={bus._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#14213D]">{bus.busNumber}</div>
                      <div className="text-xs text-slate-500">{bus.registrationNumber}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium">{bus.busType}</td>
                    <td className="px-4 py-3.5 text-xs">
                      {bus.route ? (
                        <div>
                          <span className="font-bold text-[#14213D]">{bus.route.routeId}</span>
                          <div className="text-slate-500">
                            {bus.route.startingLocation} → {bus.route.destination}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-semibold text-slate-800">{bus.driverName}</div>
                      <div className="text-slate-500">Cond: {bus.conductorName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {new Date(bus.registrationDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={bus.currentStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(bus)}
                          className="p-2 rounded-lg text-slate-600 hover:text-[#14213D] hover:bg-slate-100 transition cursor-pointer"
                          title="Edit Bus"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(bus)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer"
                          title="Delete Bus"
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

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBus ? `Edit Bus (${editingBus.busNumber})` : 'Register New Bus'}
        subtitle="Enter official APSRTC fleet and crew assignment details."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Bus Number *
              </label>
              <input
                type="text"
                required
                placeholder="AP-07-Z-0499"
                value={form.busNumber}
                onChange={(e) => setForm({ ...form, busNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Registration Number *
              </label>
              <input
                type="text"
                required
                placeholder="AP07Z0499"
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Bus Type *
              </label>
              <select
                value={form.busType}
                onChange={(e) => setForm({ ...form, busType: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {['Palle Velugu', 'Express', 'Ultra Deluxe', 'Super Luxury', 'Metro Express'].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Assigned Route
              </label>
              <select
                value={form.route}
                onChange={(e) => setForm({ ...form, route: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">-- Unassigned --</option>
                {routes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.routeId}: {r.startingLocation} → {r.destination}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Driver Name *
              </label>
              <input
                type="text"
                required
                value={form.driverName}
                onChange={(e) => setForm({ ...form, driverName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Conductor Name *
              </label>
              <input
                type="text"
                required
                value={form.conductorName}
                onChange={(e) => setForm({ ...form, conductorName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Registration Date *
              </label>
              <input
                type="date"
                required
                value={form.registrationDate}
                onChange={(e) => setForm({ ...form, registrationDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Current Status *
              </label>
              <select
                value={form.currentStatus}
                onChange={(e) => setForm({ ...form, currentStatus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {['Active', 'Under Maintenance', 'Inactive', 'Breakdown'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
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
              {saving ? 'Saving...' : editingBus ? 'Update Bus' : 'Create Bus'}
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

export default BusManagementPage;
