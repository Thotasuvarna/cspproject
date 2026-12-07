import React, { useEffect, useState, useCallback } from 'react';
import { Search, MessageSquareWarning, CheckCircle, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';
import { useConfirmDialog } from '../../hooks/useConfirm';

const CATEGORIES = [
  'All',
  'Bus Delay',
  'Bus Breakdown',
  'Poor Bus Condition',
  'Staff Behaviour',
  'Irregular Timings',
  'Other',
];

const ComplaintManagementPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: 'Pending', resolutionRemarks: '' });
  const [saving, setSaving] = useState(false);

  const { confirmState, askConfirmation, closeConfirmation } = useConfirmDialog();

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/complaints', {
        params: { search, category: categoryFilter, status: statusFilter },
      });
      setComplaints(data.data || []);
      setSummary(data.summary || { total: 0, pending: 0, inProgress: 0, resolved: 0 });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchComplaints(), 200);
    return () => clearTimeout(timer);
  }, [fetchComplaints]);

  const openResolveModal = (cmp) => {
    setSelectedComplaint(cmp);
    setUpdateForm({
      status: cmp.status,
      resolutionRemarks: cmp.resolutionRemarks || '',
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/complaints/${selectedComplaint._id}`, updateForm);
      toast.success(data.message);
      setSelectedComplaint(null);
      fetchComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update complaint.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (cmp) => {
    askConfirmation({
      title: 'Delete Complaint',
      message: `Remove complaint ${cmp.complaintId} permanently?`,
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/complaints/${cmp._id}`);
          toast.success(data.message);
          closeConfirmation();
          fetchComplaints();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete complaint.');
          closeConfirmation();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14213D]">Passenger Complaints</h1>
        <p className="text-sm text-slate-500">
          Review passenger grievances, assign resolution status, and publish remarks to tracking IDs.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Complaints</div>
          <div className="text-2xl font-extrabold text-[#14213D] mt-1">{summary.total}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs">
          <div className="text-xs font-semibold text-amber-700 uppercase">Pending</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{summary.pending}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-xs">
          <div className="text-xs font-semibold text-blue-700 uppercase">In Progress</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{summary.inProgress}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs">
          <div className="text-xs font-semibold text-emerald-700 uppercase">Resolved</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{summary.resolved}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Complaint ID, bus number, or passenger name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
        >
          {['All', 'Pending', 'In Progress', 'Resolved'].map((st) => (
            <option key={st} value={st}>
              {st === 'All' ? 'All Statuses' : st}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <LoadingSpinner message="Loading complaints..." />
        ) : complaints.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={MessageSquareWarning} title="No complaints match your filters" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Tracking ID</th>
                  <th className="px-4 py-3.5">Passenger</th>
                  <th className="px-4 py-3.5">Bus &amp; Category</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {complaints.map((cmp) => (
                  <tr key={cmp._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="font-extrabold text-[#B5121B]">{cmp.complaintId}</span>
                      <div className="text-[11px] text-slate-500">
                        {new Date(cmp.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-semibold text-[#14213D]">{cmp.passengerName}</div>
                      <div className="text-slate-500">{cmp.contactNumber || 'No phone'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-bold text-[#14213D]">{cmp.busNumber}</div>
                      <div className="text-slate-600">{cmp.category}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs max-w-sm">
                      <div className="text-slate-700">{cmp.description}</div>
                      {cmp.resolutionRemarks && (
                        <div className="mt-1 text-emerald-700 font-medium">
                          Remark: {cmp.resolutionRemarks}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={cmp.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openResolveModal(cmp)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#14213D] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cmp)}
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
        isOpen={Boolean(selectedComplaint)}
        onClose={() => setSelectedComplaint(null)}
        title={`Update Complaint (${selectedComplaint?.complaintId})`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div>
              <span className="font-bold">Bus:</span> {selectedComplaint?.busNumber} •{' '}
              <span className="font-bold">Category:</span> {selectedComplaint?.category}
            </div>
            <div className="text-slate-600">{selectedComplaint?.description}</div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status *</label>
            <select
              value={updateForm.status}
              onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {['Pending', 'In Progress', 'Resolved'].map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Resolution Remarks (visible to passenger tracker)
            </label>
            <textarea
              rows={3}
              placeholder="Enter action taken by depot..."
              value={updateForm.resolutionRemarks}
              onChange={(e) =>
                setUpdateForm({ ...updateForm, resolutionRemarks: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setSelectedComplaint(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? 'Updating...' : 'Save Resolution'}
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

export default ComplaintManagementPage;
