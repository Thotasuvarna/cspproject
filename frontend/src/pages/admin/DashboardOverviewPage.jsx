import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bus,
  CheckCircle2,
  Wrench,
  BellRing,
  AlertOctagon,
  MessageSquareWarning,
  ArrowRight,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { toast } from 'react-toastify';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const DashboardOverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/overview')
      .then((res) => {
        if (active && res.data?.success) {
          setData(res.data.data);
        }
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Failed to load dashboard statistics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner message="Loading depot overview..." />;
  if (!data) return null;

  const {
    stats,
    busStatusDistribution,
    monthlyMaintenanceChart,
    recentBreakdowns,
    recentComplaints,
    upcomingMaintenanceAlerts,
  } = data;

  const cards = [
    {
      label: 'Total Registered Buses',
      value: stats.totalRegisteredBuses,
      icon: Bus,
      color: 'text-[#14213D] bg-slate-100',
    },
    {
      label: 'Active Buses',
      value: stats.activeBuses,
      icon: CheckCircle2,
      color: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Buses Under Maintenance',
      value: stats.busesUnderMaintenance,
      icon: Wrench,
      color: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Maintenance Due',
      value: stats.maintenanceDue,
      icon: BellRing,
      color: 'text-orange-700 bg-orange-50',
    },
    {
      label: 'Reported Breakdowns',
      value: stats.reportedBreakdowns,
      icon: AlertOctagon,
      color: 'text-red-700 bg-red-50',
    },
    {
      label: 'Pending Complaints',
      value: stats.pendingComplaints,
      icon: MessageSquareWarning,
      color: 'text-[#B5121B] bg-red-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D]">Depot Dashboard Overview</h1>
          <p className="text-sm text-slate-500">
            Real-time metrics calculated from MongoDB fleet, maintenance, breakdown, and complaint records.
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#14213D]">{card.value}</div>
                <div className="text-xs font-medium text-slate-500 mt-0.5">{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-base font-bold text-[#14213D] mb-4">Bus Fleet Status Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={busStatusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {busStatusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-base font-bold text-[#14213D] mb-4">
            Monthly Maintenance Expenditure (INR)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyMaintenanceChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => [`₹${Number(val).toLocaleString()}`, 'Cost']} />
                <Bar dataKey="cost" name="Maintenance Cost (₹)" fill="#B5121B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Activity Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Maintenance Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#14213D]">Upcoming Maintenance Alerts</h3>
            <Link
              to="/admin/maintenance"
              className="text-xs font-semibold text-[#B5121B] hover:underline inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingMaintenanceAlerts.length === 0 ? (
              <p className="text-xs text-slate-500">No immediate servicing alerts.</p>
            ) : (
              upcomingMaintenanceAlerts.map((alert) => (
                <div
                  key={alert._id}
                  className={`p-3 rounded-xl border text-xs ${
                    alert.alertInfo.isOverdue
                      ? 'bg-red-50 border-red-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-[#14213D]">
                    <span>{alert.busNumber}</span>
                    <span
                      className={
                        alert.alertInfo.isOverdue ? 'text-red-700' : 'text-amber-700'
                      }
                    >
                      {alert.alertInfo.isOverdue
                        ? `Overdue (${Math.abs(alert.alertInfo.daysUntilService)}d)`
                        : `Due in ${alert.alertInfo.daysUntilService}d`}
                    </span>
                  </div>
                  <div className="text-slate-600 mt-1">{alert.maintenanceType}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Breakdown Activities */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#14213D]">Recent Breakdown Activities</h3>
            <Link
              to="/admin/breakdowns"
              className="text-xs font-semibold text-[#B5121B] hover:underline inline-flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentBreakdowns.map((bd) => (
              <div
                key={bd._id}
                className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#14213D]">{bd.busNumber}</span>
                  <StatusBadge status={bd.repairStatus} />
                </div>
                <div className="text-slate-600 truncate">{bd.breakdownLocation}</div>
                <div className="text-slate-500 mt-0.5 truncate">{bd.problemDescription}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Passenger Complaints */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#14213D]">Recent Passenger Complaints</h3>
            <Link
              to="/admin/complaints"
              className="text-xs font-semibold text-[#B5121B] hover:underline inline-flex items-center gap-1"
            >
              Resolve <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentComplaints.map((cmp) => (
              <div
                key={cmp._id}
                className="p-3 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#14213D]">{cmp.complaintId}</span>
                  <StatusBadge status={cmp.status} />
                </div>
                <div className="text-slate-700 font-medium">
                  {cmp.busNumber} • {cmp.category}
                </div>
                <div className="text-slate-500 mt-0.5 truncate">{cmp.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverviewPage;
