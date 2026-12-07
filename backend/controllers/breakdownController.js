const Breakdown = require('../models/Breakdown');
const Bus = require('../models/Bus');

// GET /api/breakdowns
const getBreakdowns = async (req, res, next) => {
  try {
    const { search, status, busId } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.repairStatus = status;
    }
    if (busId) {
      filter.bus = busId;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { busNumber: regex },
        { breakdownLocation: regex },
        { problemDescription: regex },
        { assignedTechnician: regex },
      ];
    }

    const breakdowns = await Breakdown.find(filter)
      .populate('bus', 'busNumber busType currentStatus driverName')
      .populate('route', 'routeId startingLocation destination')
      .sort({ breakdownDate: -1, createdAt: -1 });

    res.json({ success: true, count: breakdowns.length, data: breakdowns });
  } catch (error) {
    next(error);
  }
};

// POST /api/breakdowns
const createBreakdown = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.body.bus);
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Selected bus not found.' });
    }

    const breakdown = await Breakdown.create({
      bus: bus._id,
      busNumber: bus.busNumber,
      route: req.body.route || bus.route || null,
      breakdownLocation: req.body.breakdownLocation,
      breakdownDate: req.body.breakdownDate || new Date(),
      problemDescription: req.body.problemDescription,
      repairStatus: req.body.repairStatus || 'Reported',
      repairCompletionDetails: req.body.repairCompletionDetails || '',
      assignedTechnician: req.body.assignedTechnician || 'Unassigned',
      repairedAt: req.body.repairStatus === 'Repaired' ? new Date() : null,
    });

    if (breakdown.repairStatus !== 'Repaired') {
      bus.currentStatus = 'Breakdown';
      await bus.save();
    }

    const populated = await Breakdown.findById(breakdown._id)
      .populate('bus', 'busNumber busType currentStatus')
      .populate('route', 'routeId startingLocation destination');

    return res.status(201).json({
      success: true,
      message: `Breakdown report logged for ${bus.busNumber}.`,
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/breakdowns/:id
const updateBreakdown = async (req, res, next) => {
  try {
    const breakdown = await Breakdown.findById(req.params.id);
    if (!breakdown) {
      return res.status(404).json({ success: false, message: 'Breakdown record not found.' });
    }

    const fields = [
      'breakdownLocation',
      'breakdownDate',
      'problemDescription',
      'repairStatus',
      'repairCompletionDetails',
      'assignedTechnician',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        breakdown[field] = req.body[field];
      }
    });

    if (breakdown.repairStatus === 'Repaired' && !breakdown.repairedAt) {
      breakdown.repairedAt = new Date();
    } else if (breakdown.repairStatus !== 'Repaired') {
      breakdown.repairedAt = null;
    }

    await breakdown.save();

    const bus = await Bus.findById(breakdown.bus);
    if (bus) {
      if (breakdown.repairStatus === 'Repaired' && bus.currentStatus === 'Breakdown') {
        bus.currentStatus = 'Active';
        await bus.save();
      } else if (breakdown.repairStatus !== 'Repaired') {
        bus.currentStatus = 'Breakdown';
        await bus.save();
      }
    }

    const populated = await Breakdown.findById(breakdown._id)
      .populate('bus', 'busNumber busType currentStatus')
      .populate('route', 'routeId startingLocation destination');

    return res.json({
      success: true,
      message: 'Breakdown status updated successfully.',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/breakdowns/:id
const deleteBreakdown = async (req, res, next) => {
  try {
    const breakdown = await Breakdown.findByIdAndDelete(req.params.id);
    if (!breakdown) {
      return res.status(404).json({ success: false, message: 'Breakdown record not found.' });
    }
    return res.json({
      success: true,
      message: 'Breakdown record deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getBreakdowns,
  createBreakdown,
  updateBreakdown,
  deleteBreakdown,
};
