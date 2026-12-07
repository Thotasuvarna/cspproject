import React from 'react';
import { Loader2, Inbox } from 'lucide-react';

export const LoadingSpinner = ({ message = 'Loading transport data...' }) => (
  <div className="flex flex-col items-center justify-center py-14 text-slate-500">
    <Loader2 className="w-8 h-8 animate-spin text-[#B5121B] mb-3" />
    <p className="text-sm font-medium">{message}</p>
  </div>
);

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  action = null,
}) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
    <div className="w-12 h-12 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
      <Icon className="w-6 h-6" />
    </div>
    <h4 className="text-sm font-semibold text-[#14213D] mb-1">{title}</h4>
    <p className="text-xs text-slate-500 max-w-sm mb-4">{description}</p>
    {action}
  </div>
);
