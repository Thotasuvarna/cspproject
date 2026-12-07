const Bus = require('../models/Bus');
const MaintenanceRecord = require('../models/MaintenanceRecord');
const Breakdown = require('../models/Breakdown');
const Complaint = require('../models/Complaint');
const Route = require('../models/Route');
const Feedback = require('../models/Feedback');
const { computeAlertState } = require('./maintenanceController');

// GET /api/dashboard/overview
const getDashboardOverview = async (req, res, next) => {
  try {
    const [buses, maintenanceRecords, breakdowns, complaints] = await Promise.all([
      Bus.find().lean(),
      MaintenanceRecord.find().sort({ nextServiceDate: 1 }).lean(),
      Breakdown.find().sort({ breakdownDate: -1 }).lean(),
      Complaint.find().sort({ createdAt: -1 }).lean(),
    ]);

    const totalRegisteredBuses = buses.length;
    const activeBuses = buses.filter((b) => b.currentStatus === 'Active').length;
    const busesUnderMaintenance = buses.filter(
      (b) => b.currentStatus === 'Under Maintenance'
    ).length;
    const inactiveBuses = buses.filter((b) => b.currentStatus === 'Inactive').length;
    const breakdownBuses = buses.filter((b) => b.currentStatus === 'Breakdown').length;

    const maintenanceWithAlerts = maintenanceRecords.map((rec) => ({
      ...rec,
      alertInfo: computeAlertState(rec),
    }));

    const upcomingMaintenanceAlerts = maintenanceWithAlerts.filter(
      (rec) => rec.alertInfo.isOverdue || rec.alertInfo.isDueSoon
    );

    const reportedBreakdowns = breakdowns.filter(
      (b) => b.repairStatus !== 'Repaired'
    ).length;

    const pendingComplaints = complaints.filter((c) => c.status === 'Pending').length;

    const busStatusDistribution = [
      { name: 'Active', value: activeBuses, color: '#16A34A' },
      { name: 'Under Maintenance', value: busesUnderMaintenance, color: '#EA580C' },
      { name: 'Breakdown', value: breakdownBuses, color: '#DC2626' },
      { name: 'Inactive', value: inactiveBuses, color: '#64748B' },
    ];

    // Group maintenance costs & count by month
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = new Map();
    maintenanceRecords.forEach((rec) => {
      const dt = new Date(rec.inspectionDate);
      const label = `${monthNames[dt.getMonth()]} ${dt.getFullYear()}`;
      const existing = monthlyMap.get(label) || { month: label, cost: 0, count: 0, sortKey: dt.getFullYear() * 12 + dt.getMonth() };
      existing.cost += Number(rec.maintenanceCost || 0);
      existing.count += 1;
      monthlyMap.set(label, existing);
    });

    const monthlyMaintenanceChart = Array.from(monthlyMap.values()).sort(
      (a, b) => a.sortKey - b.sortKey
    );

    res.json({
      success: true,
      data: {
        stats: {
          totalRegisteredBuses,
          activeBuses,
          busesUnderMaintenance,
          maintenanceDue: upcomingMaintenanceAlerts.length,
          reportedBreakdowns,
          pendingComplaints,
        },
        busStatusDistribution,
        monthlyMaintenanceChart,
        recentBreakdowns: breakdowns.slice(0, 5),
        recentComplaints: complaints.slice(0, 5),
        upcomingMaintenanceAlerts: upcomingMaintenanceAlerts.slice(0, 6),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/analytics
const getAnalytics = async (req, res, next) => {
  try {
    const [buses, routes, maintenanceRecords, breakdowns, complaints, feedbacks] =
      await Promise.all([
        Bus.find().lean(),
        Route.find().lean(),
        MaintenanceRecord.find().sort({ inspectionDate: -1 }).lean(),
        Breakdown.find().sort({ breakdownDate: -1 }).lean(),
        Complaint.find().lean(),
        Feedback.find().lean(),
      ]);

    const totalBuses = buses.length;
    const activeBuses = buses.filter((b) => b.currentStatus === 'Active').length;
    const busAvailabilityPercentage =
      totalBuses > 0 ? Number(((activeBuses / totalBuses) * 100).toFixed(1)) : 0;

    const totalMaintenanceCost = maintenanceRecords.reduce(
      (sum, r) => sum + Number(r.maintenanceCost || 0),
      0
    );

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyCostsMap = new Map();
    maintenanceRecords.forEach((rec) => {
      const dt = new Date(rec.inspectionDate);
      const label = `${monthNames[dt.getMonth()]} ${dt.getFullYear()}`;
      const existing = monthlyCostsMap.get(label) || {
        month: label,
        totalCost: 0,
        services: 0,
        sortKey: dt.getFullYear() * 12 + dt.getMonth(),
      };
      existing.totalCost += Number(rec.maintenanceCost || 0);
      existing.services += 1;
      monthlyCostsMap.set(label, existing);
    });
    const monthlyMaintenanceCosts = Array.from(monthlyCostsMap.values()).sort(
      (a, b) => a.sortKey - b.sortKey
    );

    // Breakdown frequency by bus
    const breakdownByBusMap = new Map();
    breakdowns.forEach((bd) => {
      const count = breakdownByBusMap.get(bd.busNumber) || 0;
      breakdownByBusMap.set(bd.busNumber, count + 1);
    });
    const breakdownFrequencyByBus = Array.from(breakdownByBusMap.entries()).map(
      ([busNumber, count]) => ({ busNumber, breakdowns: count })
    );

    // Breakdown status counts
    const breakdownByStatus = ['Reported', 'Repairing', 'Repaired'].map((status) => ({
      status,
      count: breakdowns.filter((b) => b.repairStatus === status).length,
    }));

    // Complaint statistics by category and status
    const complaintCategories = [
      'Bus Delay',
      'Bus Breakdown',
      'Poor Bus Condition',
      'Staff Behaviour',
      'Irregular Timings',
      'Other',
    ];
    const complaintsByCategory = complaintCategories.map((category) => ({
      category,
      count: complaints.filter((c) => c.category === category).length,
    }));

    const complaintsByStatus = ['Pending', 'In Progress', 'Resolved'].map((status) => ({
      status,
      count: complaints.filter((c) => c.status === status).length,
    }));

    const averageRating =
      feedbacks.length > 0
        ? Number(
            (
              feedbacks.reduce((sum, f) => sum + Number(f.rating || 0), 0) / feedbacks.length
            ).toFixed(1)
          )
        : 0;

    res.json({
      success: true,
      data: {
        summary: {
          totalBuses,
          totalRoutes: routes.length,
          busAvailabilityPercentage,
          totalMaintenanceCost,
          totalBreakdowns: breakdowns.length,
          totalComplaints: complaints.length,
          resolvedComplaints: complaints.filter((c) => c.status === 'Resolved').length,
          averageFeedbackRating: averageRating,
        },
        monthlyMaintenanceCosts,
        breakdownFrequencyByBus,
        breakdownByStatus,
        complaintsByCategory,
        complaintsByStatus,
        maintenanceHistory: maintenanceRecords,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardOverview, getAnalytics };
