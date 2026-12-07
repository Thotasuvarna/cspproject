const Bus = require('../models/Bus');
const Route = require('../models/Route');
const Timetable = require('../models/Timetable');
const Breakdown = require('../models/Breakdown');

// GET /api/public/polepalli-overview
const getPolepalliOverview = async (req, res, next) => {
  try {
    const [buses, routes, timetables, activeBreakdowns] = await Promise.all([
      Bus.find().populate('route', 'routeId startingLocation destination').lean(),
      Route.find({ isActive: true })
        .populate('assignedBus', 'busNumber busType currentStatus')
        .lean(),
      Timetable.find()
        .populate('bus', 'busNumber busType currentStatus')
        .populate('route', 'routeId intermediateStops distance')
        .sort({ departureTime: 1 })
        .lean(),
      Breakdown.find({ repairStatus: { $ne: 'Repaired' } })
        .sort({ breakdownDate: -1 })
        .lean(),
    ]);

    const polepalliRegex = /polepalli/i;
    const polepalliRoutes = routes.filter(
      (r) =>
        polepalliRegex.test(r.startingLocation) ||
        polepalliRegex.test(r.destination) ||
        (r.intermediateStops || []).some((stop) => polepalliRegex.test(stop))
    );

    const polepalliTimetables = timetables.filter(
      (t) =>
        polepalliRegex.test(t.startingPoint) ||
        polepalliRegex.test(t.destination) ||
        (t.route?.intermediateStops || []).some((stop) => polepalliRegex.test(stop))
    );

    const nearbyDestinationsSet = new Set();
    polepalliRoutes.forEach((r) => {
      if (!polepalliRegex.test(r.startingLocation)) nearbyDestinationsSet.add(r.startingLocation);
      if (!polepalliRegex.test(r.destination)) nearbyDestinationsSet.add(r.destination);
      (r.intermediateStops || []).forEach((stop) => {
        if (!polepalliRegex.test(stop)) nearbyDestinationsSet.add(stop);
      });
    });

    // Dynamic transport announcements derived from real DB status
    const announcements = [];
    timetables.forEach((t) => {
      if (t.serviceStatus === 'Cancelled') {
        announcements.push({
          id: `tt-${t._id}`,
          type: 'danger',
          title: `Service Cancelled: ${t.busNumber} (${t.startingPoint} - ${t.destination})`,
          detail:
            t.remarks ||
            `Scheduled ${t.departureTime} trip is currently cancelled by depot staff.`,
          updatedAt: t.updatedAt,
        });
      } else if (t.serviceStatus === 'Delayed') {
        announcements.push({
          id: `tt-${t._id}`,
          type: 'warning',
          title: `Delay Alert: ${t.busNumber} (${t.startingPoint} - ${t.destination})`,
          detail:
            t.remarks ||
            `Scheduled ${t.departureTime} service is running delayed.`,
          updatedAt: t.updatedAt,
        });
      }
    });

    activeBreakdowns.forEach((bd) => {
      announcements.push({
        id: `bd-${bd._id}`,
        type: 'warning',
        title: `Breakdown Notice: ${bd.busNumber} (${bd.repairStatus})`,
        detail: `${bd.breakdownLocation} — ${bd.problemDescription}`,
        updatedAt: bd.updatedAt,
      });
    });

    if (announcements.length === 0) {
      announcements.push({
        id: 'normal-ops',
        type: 'success',
        title: 'All Polepalli Village Services Operating Normally',
        detail: 'No active service disruptions or cancellations reported in the system.',
        updatedAt: new Date(),
      });
    }

    const availableBuses = buses.filter((b) => b.currentStatus === 'Active');

    res.json({
      success: true,
      isDemonstrationData: true,
      data: {
        summary: {
          totalBuses: buses.length,
          availableBuses: availableBuses.length,
          polepalliRoutesCount: polepalliRoutes.length,
          dailyTripsCount: polepalliTimetables.length,
        },
        availableBuses,
        polepalliRoutes,
        polepalliTimetables,
        nearbyDestinations: Array.from(nearbyDestinationsSet),
        announcements,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/public/buses/search
const searchPublicBuses = async (req, res, next) => {
  try {
    const { source, destination, busNumber } = req.query;
    const filter = {};

    if (source) {
      filter.startingPoint = new RegExp(source.trim(), 'i');
    }
    if (destination) {
      filter.destination = new RegExp(destination.trim(), 'i');
    }
    if (busNumber) {
      filter.busNumber = new RegExp(busNumber.trim(), 'i');
    }

    const timetables = await Timetable.find(filter)
      .populate('bus', 'busNumber busType currentStatus driverName conductorName seatingCapacity')
      .populate('route', 'routeId startingLocation destination intermediateStops distance')
      .sort({ departureTime: 1 })
      .lean();

    res.json({
      success: true,
      isDemonstrationData: true,
      count: timetables.length,
      data: timetables,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPolepalliOverview, searchPublicBuses };
