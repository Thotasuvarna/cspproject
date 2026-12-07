import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Wrench, AlertTriangle, Bell } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';
import { useConfirmDialog } from '../../hooks/useConfirm';

const MAINTENANCE_TYPES = [
  'Routine Inspection',
  'Periodic Servicing',
  'Engine Repair',
  'Brake & Tyre Service',
  'Electrical Repair',
  'Body & Suspension',
  'Emergency Repair',
];

const INITIAL_FORM = {
  bus: '',
  maintenanceType: 'Routine Inspection',
  inspectionDate: '',
  serviceDescription: '',
  partsReplaced: '',
  maintenanceCost: '',
  technicianName: '',
  nextServiceDate: '',
  maintenanceStatus: 'Scheduled',
};

const MaintenanceManagementPage = () => {
  const [records, setRecords] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const { confirmState, askConfirmation, closeConfirmation } = useConfirmDialog();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [maintRes, busRes] = await Promise.all([
        api.get('/maintenance', { params: { search, status: statusFilter } }),
        api.get('/buses'),
      ]);
      setRecords(maintRes.data.data || []);
      setAlerts(maintRes.data.alerts || []);
      setBuses(busRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load maintenance records.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const openCreateModal = () => {
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);
    setEditingRecord(null);
    setForm({
      ...INITIAL_FORM,
      bus: buses[0]?._id || '',
      inspectionDate: today,
      nextServiceDate: nextMonth.toISOString().split('T')[0],
    });
    setModalOpen(true);
  };

  const openEditModal = (rec) => {
    setEditingRecord(rec);
    setForm({
      bus: rec.bus?._id || '',
      maintenanceType: rec.maintenanceType,
      inspectionDate: rec.inspectionDate
        ? new Date(rec.inspectionDate).toISOString().split('T')[0]
        : '',
      serviceDescription: rec.serviceDescription,
      partsReplaced: rec.partsReplaced || '',
      maintenanceCost: rec.maintenanceCost,
      technicianName: rec.technicianName,
      nextServiceDate: rec.nextServiceDate
        ? new Date(rec.nextServiceDate).toISOString().split('T')[0]
        : '',
      maintenanceStatus: rec.maintenanceStatus,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingRecord) {
        const { data } = await api.put(`/maintenance/${editingRecord._id}`, form);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/maintenance', form);
        toast.success(data.message);
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save maintenance record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (rec) => {
    askConfirmation({
      title: 'Delete Maintenance Record',
      message: `Delete maintenance log for ${rec.busNumber} (${rec.maintenanceType})?`,
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/maintenance/${rec._id}`);
          toast.success(data.message);
          closeConfirmation();
          fetchData();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete maintenance record.');
          closeConfirmation();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">Maintenance Management</h1>
          <p className="text-sm text-slate-500">
            Track inspections, servicing, repairs, spare parts, costs, and automated service alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold shadow-xs transition cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Add Maintenance Record
        </button>
      </div>

      {/* Automatic Maintenance Alerts */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[#14213D] mb-3">
            <Bell className="w-4 h-4 text-[#B5121B]" />
            Automatic Maintenance Alerts ({alerts.length} Buses Requiring Attention)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {alerts.map((al) => (
              <div
                key={al._id}
                className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                  al.alertInfo?.isOverdue
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">
                    {al.busNumber} —{' '}
                    {al.alertInfo?.isOverdue
                      ? `OVERDUE by ${Math.abs(al.alertInfo.daysUntilService)} day(s)`
                      : `Due in ${al.alertInfo.daysUntilService} day(s)`}
                  </div>
                  <div className="mt-0.5 opacity-90">
                    {al.maintenanceType} • Next Date:{' '}
                    {new Date(al.nextServiceDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by bus number, technician, parts, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Scheduled', 'In Progress', 'Completed', 'Overdue'].map((st) => (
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

      {/* Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Loading maintenance logs..." />
        ) : records.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Wrench} title="No maintenance records found" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Bus &amp; Type</th>
                  <th className="px-4 py-3.5">Service &amp; Parts</th>
                  <th className="px-4 py-3.5">Technician</th>
                  <th className="px-4 py-3.5">Cost (INR)</th>
                  <th className="px-4 py-3.5">Next Service</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {records.map((rec) => (
                  <tr
                    key={rec._id}
                    className={`hover:bg-slate-50/70 ${
                      rec.alertInfo?.isOverdue ? 'bg-red-50/40' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#14213D]">{rec.busNumber}</div>
                      <div className="text-xs text-slate-500">{rec.maintenanceType}</div>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="text-xs font-medium text-slate-800">
                        {rec.serviceDescription}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Parts: {rec.partsReplaced}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-semibold text-slate-800">{rec.technicianName}</div>
                      <div className="text-slate-500">
                        Inspected: {new Date(rec.inspectionDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#14213D]">
                      ₹{Number(rec.maintenanceCost).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-semibold">
                        {new Date(rec.nextServiceDate).toLocaleDateString()}
                      </div>
                      {rec.alertInfo?.isOverdue && (
                        <span className="text-[11px] font-bold text-red-600">Overdue</span>
                      )}
                      {rec.alertInfo?.isDueSoon && (
                        <span className="text-[11px] font-bold text-amber-600">Due Soon</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={rec.maintenanceStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(rec)}
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rec)}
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

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingRecord
            ? `Update Maintenance (${editingRecord.busNumber})`
            : 'Log Maintenance & Inspection'
        }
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Maintenance Type *
              </label>
              <select
                value={form.maintenanceType}
                onChange={(e) => setForm({ ...form, maintenanceType: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {MAINTENANCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Inspection Date *
              </label>
              <input
                type="date"
                required
                value={form.inspectionDate}
                onChange={(e) => setForm({ ...form, inspectionDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Next Service Date *
              </label>
              <input
                type="date"
                required
                value={form.nextServiceDate}
                onChange={(e) => setForm({ ...form, nextServiceDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Maintenance Cost (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.maintenanceCost}
                onChange={(e) => setForm({ ...form, maintenanceCost: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Technician Name *
              </label>
              <input
                type="text"
                required
                value={form.technicianName}
                onChange={(e) => setForm({ ...form, technicianName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Parts Replaced
              </label>
              <input
                type="text"
                placeholder="e.g., Brake Liners, Air Filter"
                value={form.partsReplaced}
                onChange={(e) => setForm({ ...form, partsReplaced: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Maintenance Status *
              </label>
              <select
                value={form.maintenanceStatus}
                onChange={(e) => setForm({ ...form, maintenanceStatus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {['Scheduled', 'In Progress', 'Completed', 'Overdue'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Service Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.serviceDescription}
              onChange={(e) => setForm({ ...form, serviceDescription: e.target.value })}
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
              {saving ? 'Saving...' : 'Save Maintenance Record'}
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

export default MaintenanceManagementPage;
