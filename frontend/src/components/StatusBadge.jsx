import React from 'react';

const STATUS_STYLES = {
  // Bus statuses
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Under Maintenance': 'bg-amber-50 text-amber-700 border-amber-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Breakdown: 'bg-red-50 text-red-700 border-red-200',

  // Timetable statuses
  'On Time': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Delayed: 'bg-amber-50 text-amber-700 border-amber-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',

  // Maintenance statuses
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  Scheduled: 'bg-slate-100 text-slate-700 border-slate-200',
  Overdue: 'bg-red-50 text-red-700 border-red-200',

  // Breakdown statuses
  Reported: 'bg-red-50 text-red-700 border-red-200',
  Repairing: 'bg-amber-50 text-amber-700 border-amber-200',
  Repaired: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Complaint statuses
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Feedback
  Reviewed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Unreviewed: 'bg-amber-50 text-amber-700 border-amber-200',
};

const DOT_COLORS = {
  Active: 'bg-emerald-500',
  'On Time': 'bg-emerald-500',
  Completed: 'bg-emerald-500',
  Repaired: 'bg-emerald-500',
  Resolved: 'bg-emerald-500',
  Reviewed: 'bg-emerald-500',
  'Under Maintenance': 'bg-amber-500',
  Delayed: 'bg-amber-500',
  Repairing: 'bg-amber-500',
  Pending: 'bg-amber-500',
  Unreviewed: 'bg-amber-500',
  'In Progress': 'bg-blue-500',
  Breakdown: 'bg-red-500',
  Cancelled: 'bg-red-500',
  Overdue: 'bg-red-500',
  Reported: 'bg-red-500',
  Inactive: 'bg-slate-400',
  Scheduled: 'bg-slate-400',
};

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const dot = DOT_COLORS[status] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

export default StatusBadge;
