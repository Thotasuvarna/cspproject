const Timetable = require('../models/Timetable');
const Bus = require('../models/Bus');
const Route = require('../models/Route');

// GET /api/timetables
const getTimetables = async (req, res, next) => {
  try {
    const { source, destination, busNumber, status, search } = req.query;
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
    if (status && status !== 'All') {
      filter.serviceStatus = status;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { busNumber: regex },
        { startingPoint: regex },
        { destination: regex },
        { remarks: regex },
      ];
    }

    const timetables = await Timetable.find(filter)
      .populate('bus', 'busNumber busType currentStatus driverName seatingCapacity')
      .populate('route', 'routeId intermediateStops distance')
      .sort({ departureTime: 1 });

    res.json({ success: true, count: timetables.length, data: timetables });
  } catch (error) {
    next(error);
  }
};

// POST /api/timetables
const createTimetable = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.body.bus);
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Selected bus not found.' });
    }

    const route = await Route.findById(req.body.route);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Selected route not found.' });
    }

    const entry = await Timetable.create({
      bus: bus._id,
      busNumber: bus.busNumber,
      route: route._id,
      startingPoint: req.body.startingPoint || route.startingLocation,
      destination: req.body.destination || route.destination,
      departureTime: req.body.departureTime,
      arrivalTime: req.body.arrivalTime,
      serviceStatus: req.body.serviceStatus || 'On Time',
      operatingDays: req.body.operatingDays || ['Daily'],
      remarks: req.body.remarks || '',
      isAvailable: req.body.isAvailable !== undefined ? req.body.isAvailable : true,
    });

    const populated = await Timetable.findById(entry._id)
      .populate('bus', 'busNumber busType currentStatus')
      .populate('route', 'routeId intermediateStops distance');

    return res.status(201).json({
      success: true,
      message: 'Timetable schedule added successfully.',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/timetables/:id
const updateTimetable = async (req, res, next) => {
  try {
    const entry = await Timetable.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Timetable entry not found.' });
    }

    if (req.body.bus) {
      const bus = await Bus.findById(req.body.bus);
      if (!bus) {
        return res.status(404).json({ success: false, message: 'Selected bus not found.' });
      }
      entry.bus = bus._id;
      entry.busNumber = bus.busNumber;
    }

    if (req.body.route) {
      const route = await Route.findById(req.body.route);
      if (!route) {
        return res.status(404).json({ success: false, message: 'Selected route not found.' });
      }
      entry.route = route._id;
    }

    const fields = [
      'startingPoint',
      'destination',
      'departureTime',
      'arrivalTime',
      'serviceStatus',
      'operatingDays',
      'remarks',
      'isAvailable',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        entry[field] = req.body[field];
      }
    });

    await entry.save();

    const populated = await Timetable.findById(entry._id)
      .populate('bus', 'busNumber busType currentStatus')
      .populate('route', 'routeId intermediateStops distance');

    return res.json({
      success: true,
      message: 'Timetable schedule updated successfully.',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/timetables/:id
const deleteTimetable = async (req, res, next) => {
  try {
    const entry = await Timetable.findByIdAndDelete(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Timetable entry not found.' });
    }
    return res.json({
      success: true,
      message: 'Timetable entry deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getTimetables,
  createTimetable,
  updateTimetable,
  deleteTimetable,
};
