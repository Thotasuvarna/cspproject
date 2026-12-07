import React, { useEffect, useState, useCallback } from 'react';
import { Search, Star, CheckCircle2, MessageSquareHeart, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import { LoadingSpinner, EmptyState } from '../../components/LoadingSpinner';
import { useConfirmDialog } from '../../hooks/useConfirm';

const FeedbackManagementPage = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [reviewedFilter, setReviewedFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const { confirmState, askConfirmation, closeConfirmation } = useConfirmDialog();

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search, category: categoryFilter };
      if (reviewedFilter === 'Reviewed') params.reviewed = 'true';
      if (reviewedFilter === 'Unreviewed') params.reviewed = 'false';

      const { data } = await api.get('/feedback', { params });
      setFeedbacks(data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load passenger feedback.');
    } finally {
      setLoading(false);
    }
  }, [search, reviewedFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchFeedbacks(), 200);
    return () => clearTimeout(timer);
  }, [fetchFeedbacks]);

  const handleMarkReviewed = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/feedback/${selectedFeedback._id}/review`, {
        isReviewed: true,
        adminNotes,
      });
      toast.success(data.message);
      setSelectedFeedback(null);
      fetchFeedbacks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update feedback.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (fb) => {
    askConfirmation({
      title: 'Delete Feedback',
      message: `Delete feedback submitted by ${fb.passengerName}?`,
      onConfirm: async () => {
        try {
          const { data } = await api.delete(`/feedback/${fb._id}`);
          toast.success(data.message);
          closeConfirmation();
          fetchFeedbacks();
        } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete feedback.');
          closeConfirmation();
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14213D]">Passenger Feedback</h1>
        <p className="text-sm text-slate-500">
          Read commuter suggestions, service ratings, and mark entries as reviewed by depot staff.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by passenger, bus number, route, or message..."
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
          {[
            'All',
            'Service Quality',
            'Timeliness',
            'Cleanliness',
            'Staff Conduct',
            'Suggestion',
            'Appreciation',
          ].map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          {['All', 'Unreviewed', 'Reviewed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setReviewedFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                reviewedFilter === st
                  ? 'bg-[#14213D] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <LoadingSpinner message="Loading passenger feedback..." />
      ) : feedbacks.length === 0 ? (
        <EmptyState icon={MessageSquareHeart} title="No feedback entries found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbacks.map((fb) => (
            <div
              key={fb._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="font-bold text-[#14213D]">{fb.passengerName}</div>
                    <div className="text-xs text-slate-500">
                      {fb.busNumber} • {fb.routeName} • {fb.category}
                    </div>
                  </div>
                  <StatusBadge status={fb.isReviewed ? 'Reviewed' : 'Unreviewed'} />
                </div>

                <div className="flex items-center gap-1 my-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= fb.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-semibold text-slate-600 ml-1">
                    {fb.rating}/5
                  </span>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{fb.message}</p>

                {fb.adminNotes && (
                  <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    <span className="font-bold text-[#14213D]">Depot Note: </span>
                    {fb.adminNotes}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <span className="text-slate-400">
                  {new Date(fb.createdAt).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-2">
                  {!fb.isReviewed && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFeedback(fb);
                        setAdminNotes(fb.adminNotes || '');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#14213D] hover:bg-slate-800 text-white font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Reviewed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(fb)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedFeedback)}
        onClose={() => setSelectedFeedback(null)}
        title="Review Passenger Feedback"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleMarkReviewed} className="space-y-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
            {selectedFeedback?.message}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Depot Review Notes (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Internal note or action taken..."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setSelectedFeedback(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Confirm Reviewed'}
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

export default FeedbackManagementPage;
