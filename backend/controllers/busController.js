const Bus = require('../models/Bus');
const Route = require('../models/Route');

// GET /api/buses
const getBuses = async (req, res, next) => {
  try {
    const { search, status, busType } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.currentStatus = status;
    }
    if (busType && busType !== 'All') {
      filter.busType = busType;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { busNumber: regex },
        { registrationNumber: regex },
        { driverName: regex },
        { conductorName: regex },
      ];
    }

    const buses = await Bus.find(filter)
      .populate('route', 'routeId startingLocation destination departureTime arrivalTime')
      .sort({ busNumber: 1 });

    res.json({ success: true, count: buses.length, data: buses });
  } catch (error) {
    next(error);
  }
};

// GET /api/buses/:id
const getBusById = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.params.id).populate('route');
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Bus not found.' });
    }
    return res.json({ success: true, data: bus });
  } catch (error) {
    return next(error);
  }
};

// POST /api/buses
const createBus = async (req, res, next) => {
  try {
    const payload = {
      busNumber: req.body.busNumber,
      registrationNumber: req.body.registrationNumber,
      busType: req.body.busType,
      route: req.body.route || null,
      driverName: req.body.driverName,
      conductorName: req.body.conductorName,
      registrationDate: req.body.registrationDate,
      currentStatus: req.body.currentStatus || 'Active',
      seatingCapacity: req.body.seatingCapacity || 48,
      depotName: req.body.depotName || 'Polepalli Sub-Depot',
    };

    const bus = await Bus.create(payload);

    if (bus.route) {
      await Route.findByIdAndUpdate(bus.route, { assignedBus: bus._id });
    }

    const populated = await Bus.findById(bus._id).populate(
      'route',
      'routeId startingLocation destination departureTime arrivalTime'
    );

    res.status(201).json({
      success: true,
      message: `Bus ${bus.busNumber} added successfully.`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/buses/:id
const updateBus = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Bus not found.' });
    }

    const fields = [
      'busNumber',
      'registrationNumber',
      'busType',
      'route',
      'driverName',
      'conductorName',
      'registrationDate',
      'currentStatus',
      'seatingCapacity',
      'depotName',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        bus[field] = req.body[field] === '' && field === 'route' ? null : req.body[field];
      }
    });

    await bus.save();

    if (bus.route) {
      await Route.findByIdAndUpdate(bus.route, { assignedBus: bus._id });
    }

    const populated = await Bus.findById(bus._id).populate(
      'route',
      'routeId startingLocation destination departureTime arrivalTime'
    );

    return res.json({
      success: true,
      message: `Bus ${bus.busNumber} updated successfully.`,
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/buses/:id
const deleteBus = async (req, res, next) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Bus not found.' });
    }

    await Route.updateMany({ assignedBus: bus._id }, { assignedBus: null });

    return res.json({
      success: true,
      message: `Bus ${bus.busNumber} deleted successfully.`,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getBuses, getBusById, createBus, updateBus, deleteBus };
