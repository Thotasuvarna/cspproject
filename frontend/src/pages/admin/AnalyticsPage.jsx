import React, { useEffect, useState } from 'react';
import { Download, Printer, Bus, IndianRupee, AlertOctagon, CheckCircle2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/analytics')
      .then((res) => {
        if (active && res.data?.success) {
          setAnalytics(res.data.data);
        }
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Failed to load analytics data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const exportCsv = () => {
    if (!analytics) return;
    const rows = [
      ['Bus Number', 'Maintenance Type', 'Inspection Date', 'Next Service Date', 'Cost (INR)', 'Technician', 'Status'],
      ...analytics.maintenanceHistory.map((m) => [
        m.busNumber,
        m.maintenanceType,
        new Date(m.inspectionDate).toISOString().split('T')[0],
        new Date(m.nextServiceDate).toISOString().split('T')[0],
        m.maintenanceCost,
        `"${(m.technicianName || '').replace(/"/g, '""')}"`,
        m.maintenanceStatus,
      ]),
    ];

    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `apsrtc-polepalli-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Analytics & Maintenance CSV report downloaded.');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  if (loading) return <LoadingSpinner message="Generating depot analytics..." />;
  if (!analytics) return null;

  const {
    summary,
    monthlyMaintenanceCosts,
    breakdownFrequencyByBus,
    complaintsByCategory,
    maintenanceHistory,
  } = analytics;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">Reports &amp; Analytics</h1>
          <p className="text-sm text-slate-500">
            Fleet availability, maintenance expenditure, breakdown frequency, and complaint trends.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14213D] hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] text-white text-sm font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Total Fleet</span>
            <Bus className="w-4 h-4 text-[#14213D]" />
          </div>
          <div className="text-2xl font-extrabold text-[#14213D] mt-2">{summary.totalBuses} Buses</div>
          <div className="text-xs text-slate-500 mt-1">{summary.totalRoutes} Active Routes</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Bus Availability</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-2">
            {summary.busAvailabilityPercentage}%
          </div>
          <div className="text-xs text-slate-500 mt-1">Active vs Total Registered Fleet</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Total Maintenance Cost</span>
            <IndianRupee className="w-4 h-4 text-[#B5121B]" />
          </div>
          <div className="text-2xl font-extrabold text-[#14213D] mt-2">
            ₹{Number(summary.totalMaintenanceCost).toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">Cumulative servicing &amp; parts</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Breakdowns &amp; Complaints</span>
            <AlertOctagon className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#14213D] mt-2">
            {summary.totalBreakdowns} / {summary.totalComplaints}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {summary.resolvedComplaints} complaints resolved • Rating {summary.averageFeedbackRating}/5
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-[#14213D] mb-4">Monthly Maintenance Costs</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyMaintenanceCosts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => [`₹${Number(val).toLocaleString()}`, 'Cost']} />
                <Legend />
                <Bar dataKey="totalCost" name="Cost (₹)" fill="#B5121B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-[#14213D] mb-4">
            Complaint Statistics by Category
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complaintsByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Complaints" fill="#14213D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Breakdown Frequency */}
      {breakdownFrequencyByBus.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-[#14213D] mb-4">Breakdown Frequency by Bus</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownFrequencyByBus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="busNumber" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="breakdowns" name="Breakdowns" fill="#EA580C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Maintenance History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-[#14213D]">Complete Maintenance History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Bus Number</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Inspection Date</th>
                <th className="px-4 py-3">Technician</th>
                <th className="px-4 py-3">Cost (₹)</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {maintenanceHistory.map((m) => (
                <tr key={m._id}>
                  <td className="px-4 py-3 font-bold text-[#14213D]">{m.busNumber}</td>
                  <td className="px-4 py-3">{m.maintenanceType}</td>
                  <td className="px-4 py-3 text-xs">
                    {new Date(m.inspectionDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-xs">{m.technicianName}</td>
                  <td className="px-4 py-3 font-bold">
                    ₹{Number(m.maintenanceCost).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.maintenanceStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
