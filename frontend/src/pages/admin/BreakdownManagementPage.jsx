import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, AlertOctagon } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';
import { useConfirmDialog } from '../../hooks/useConfirm';

const INITIAL_FORM = {
  bus: '',
  breakdownLocation: '',
  breakdownDate: '',
  problemDescription: '',
  repairStatus: 'Reported',
  assignedTechnician: '',
  repairCompletionDetails: '',
};

const BreakdownManagementPage = () => {
  const [breakdowns, setBreakdowns] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [busHistoryFilter, setBusHistoryFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const { confirmState, askConfirmation, closeConfirmation } = useConfirmDialog();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bdRes, busRes] = await Promise.all([
        api.get('/breakdowns', {
          params: {
            search,
            status: statusFilter,
            busId: busHistoryFilter || undefined,
          },
        }),
        api.get('/buses'),
      ]);
      setBreakdowns(bdRes.data.data || []);
      setBuses(busRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load breakdown reports.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, busHistoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      ...INITIAL_FORM,
      bus: buses[0]?._id || '',
      breakdownDate: new Date().toISOString().split('T')[0],
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      bus: item.bus?._id || '',
      breakdownLocation: item.breakdownLocation,
      breakdownDate: item.breakdownDate
        ? new Date(item.breakdownDate).toISOString().split('T')[0]
        : '',
      problemDescription: item.problemDescription,
      repairStatus: item.repairStatus,
      assignedTechnician: item.assignedTechnician || '',
      repairCompletionDetails: item.repairCompletionDetails || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingItem) {
        const { data } = await api.put(`/breakdowns/${editingItem._id}`, form);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/breakdowns', form);
        toast.success(data.message);
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save breakdown report.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    askConfirmation({
      title: 'Delete Breakdown Report',
      message: `Delete breakdown report for ${item.busNumber} at ${item.breakdownLocation}?`,
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/breakdowns/${item._id}`);
          toast.success(data.message);
          closeConfirmation();
          fetchData();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete breakdown record.');
          closeConfirmation();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">Breakdown Reports</h1>
          <p className="text-sm text-slate-500">
            Log on-road breakdowns, assign repair teams, and view per-bus breakdown history.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold shadow-xs transition cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Report Breakdown
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by bus number, location, or problem..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
          />
        </div>
        <select
          value={busHistoryFilter}
          onChange={(e) => setBusHistoryFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">All Buses (Breakdown History)</option>
          {buses.map((b) => (
            <option key={b._id} value={b._id}>
              {b.busNumber} History
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          {['All', 'Reported', 'Repairing', 'Repaired'].map((st) => (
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
          <LoadingSpinner message="Loading breakdown reports..." />
        ) : breakdowns.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={AlertOctagon} title="No breakdown reports found" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Bus &amp; Date</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Problem &amp; Repair Notes</th>
                  <th className="px-4 py-3.5">Technician</th>
                  <th className="px-4 py-3.5">Repair Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {breakdowns.map((bd) => (
                  <tr key={bd._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-[#14213D]">{bd.busNumber}</div>
                      <div className="text-xs text-slate-500">
                        {new Date(bd.breakdownDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700 max-w-xs">
                      {bd.breakdownLocation}
                    </td>
                    <td className="px-4 py-3.5 text-xs max-w-sm">
                      <div className="font-semibold text-slate-800">{bd.problemDescription}</div>
                      {bd.repairCompletionDetails && (
                        <div className="text-slate-500 mt-1">
                          Update: {bd.repairCompletionDetails}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium">
                      {bd.assignedTechnician || 'Unassigned'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={bd.repairStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(bd)}
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(bd)}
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
        title={
          editingItem
            ? `Update Breakdown (${editingItem.busNumber})`
            : 'Record Bus Breakdown'
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Affected Bus *
              </label>
              <select
                required
                disabled={Boolean(editingItem)}
                value={form.bus}
                onChange={(e) => setForm({ ...form, bus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white disabled:bg-slate-100"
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
                Breakdown Date *
              </label>
              <input
                type="date"
                required
                value={form.breakdownDate}
                onChange={(e) => setForm({ ...form, breakdownDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Repair Status *
              </label>
              <select
                value={form.repairStatus}
                onChange={(e) => setForm({ ...form, repairStatus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {['Reported', 'Repairing', 'Repaired'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Assigned Technician
              </label>
              <input
                type="text"
                placeholder="Technician name"
                value={form.assignedTechnician}
                onChange={(e) => setForm({ ...form, assignedTechnician: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Breakdown Location *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Near Tadikonda Cross Road"
              value={form.breakdownLocation}
              onChange={(e) => setForm({ ...form, breakdownLocation: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Problem Description *
            </label>
            <textarea
              rows={2}
              required
              value={form.problemDescription}
              onChange={(e) => setForm({ ...form, problemDescription: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Repair Completion / Dispatch Details
            </label>
            <textarea
              rows={2}
              placeholder="Notes on parts replaced or mechanic dispatch..."
              value={form.repairCompletionDetails}
              onChange={(e) => setForm({ ...form, repairCompletionDetails: e.target.value })}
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
              {saving ? 'Saving...' : 'Save Report'}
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

export default BreakdownManagementPage;
