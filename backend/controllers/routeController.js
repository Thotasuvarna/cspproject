const Route = require('../models/Route');
const Bus = require('../models/Bus');

// GET /api/routes
const getRoutes = async (req, res, next) => {
  try {
    const { search, activeOnly } = req.query;
    const filter = {};

    if (activeOnly === 'true') {
      filter.isActive = true;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { routeId: regex },
        { startingLocation: regex },
        { destination: regex },
        { intermediateStops: regex },
      ];
    }

    const routes = await Route.find(filter)
      .populate('assignedBus', 'busNumber busType currentStatus driverName')
      .sort({ routeId: 1 });

    res.json({ success: true, count: routes.length, data: routes });
  } catch (error) {
    next(error);
  }
};

// POST /api/routes
const createRoute = async (req, res, next) => {
  try {
    const stops = Array.isArray(req.body.intermediateStops)
      ? req.body.intermediateStops
      : typeof req.body.intermediateStops === 'string'
      ? req.body.intermediateStops
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const route = await Route.create({
      routeId: req.body.routeId,
      startingLocation: req.body.startingLocation,
      destination: req.body.destination,
      intermediateStops: stops,
      distance: Number(req.body.distance),
      assignedBus: req.body.assignedBus || null,
      departureTime: req.body.departureTime,
      arrivalTime: req.body.arrivalTime,
      operatingDays: req.body.operatingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      isActive: req.body.isActive !== undefined ? req.body.isActive : true,
    });

    if (route.assignedBus) {
      await Bus.findByIdAndUpdate(route.assignedBus, { route: route._id });
    }

    const populated = await Route.findById(route._id).populate(
      'assignedBus',
      'busNumber busType currentStatus'
    );

    res.status(201).json({
      success: true,
      message: `Route ${route.routeId} created successfully.`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/routes/:id
const updateRoute = async (req, res, next) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found.' });
    }

    if (req.body.intermediateStops !== undefined) {
      route.intermediateStops = Array.isArray(req.body.intermediateStops)
        ? req.body.intermediateStops
        : String(req.body.intermediateStops)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }

    const scalarFields = [
      'routeId',
      'startingLocation',
      'destination',
      'distance',
      'departureTime',
      'arrivalTime',
      'operatingDays',
      'isActive',
    ];

    scalarFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        route[field] = req.body[field];
      }
    });

    if (req.body.assignedBus !== undefined) {
      route.assignedBus = req.body.assignedBus || null;
    }

    await route.save();

    if (route.assignedBus) {
      await Bus.findByIdAndUpdate(route.assignedBus, { route: route._id });
    }

    const populated = await Route.findById(route._id).populate(
      'assignedBus',
      'busNumber busType currentStatus'
    );

    return res.json({
      success: true,
      message: `Route ${route.routeId} updated successfully.`,
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/routes/:id
const deleteRoute = async (req, res, next) => {
  try {
    const route = await Route.findByIdAndDelete(req.params.id);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found.' });
    }

    await Bus.updateMany({ route: route._id }, { route: null });

    return res.json({
      success: true,
      message: `Route ${route.routeId} deleted successfully.`,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getRoutes, createRoute, updateRoute, deleteRoute };
