const MaintenanceRecord = require('../models/MaintenanceRecord');
const Bus = require('../models/Bus');

const computeAlertState = (record) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const nextDate = new Date(record.nextServiceDate);
  nextDate.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((nextDate - now) / (1000 * 60 * 60 * 24));

  const isOverdue =
    record.maintenanceStatus === 'Overdue' ||
    (diffDays < 0 && record.maintenanceStatus !== 'In Progress');
  const isDueSoon = !isOverdue && diffDays >= 0 && diffDays <= 7;

  return {
    daysUntilService: diffDays,
    isOverdue,
    isDueSoon,
    attentionRequired: isOverdue || isDueSoon || record.maintenanceStatus === 'In Progress',
  };
};

// GET /api/maintenance
const getMaintenanceRecords = async (req, res, next) => {
  try {
    const { search, status, type } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.maintenanceStatus = status;
    }
    if (type && type !== 'All') {
      filter.maintenanceType = type;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { busNumber: regex },
        { technicianName: regex },
        { serviceDescription: regex },
        { partsReplaced: regex },
      ];
    }

    const records = await MaintenanceRecord.find(filter)
      .populate('bus', 'busNumber busType currentStatus')
      .sort({ nextServiceDate: 1, inspectionDate: -1 });

    const enriched = records.map((rec) => {
      const obj = rec.toObject();
      return {
        ...obj,
        alertInfo: computeAlertState(obj),
      };
    });

    const alerts = enriched.filter((r) => r.alertInfo.isOverdue || r.alertInfo.isDueSoon);

    res.json({
      success: true,
      count: enriched.length,
      alertCount: alerts.length,
      alerts,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/maintenance
const createMaintenanceRecord = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.body.bus);
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Selected bus not found.' });
    }

    const record = await MaintenanceRecord.create({
      bus: bus._id,
      busNumber: bus.busNumber,
      maintenanceType: req.body.maintenanceType,
      inspectionDate: req.body.inspectionDate,
      serviceDescription: req.body.serviceDescription,
      partsReplaced: req.body.partsReplaced || 'None',
      maintenanceCost: Number(req.body.maintenanceCost),
      technicianName: req.body.technicianName,
      nextServiceDate: req.body.nextServiceDate,
      maintenanceStatus: req.body.maintenanceStatus || 'Scheduled',
    });

    if (record.maintenanceStatus === 'In Progress') {
      bus.currentStatus = 'Under Maintenance';
      await bus.save();
    }

    const populated = await MaintenanceRecord.findById(record._id).populate(
      'bus',
      'busNumber busType currentStatus'
    );

    return res.status(201).json({
      success: true,
      message: `Maintenance record created for ${bus.busNumber}.`,
      data: {
        ...populated.toObject(),
        alertInfo: computeAlertState(populated),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/maintenance/:id
const updateMaintenanceRecord = async (req, res, next) => {
  try {
    const record = await MaintenanceRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Maintenance record not found.' });
    }

    if (req.body.bus) {
      const bus = await Bus.findById(req.body.bus);
      if (!bus) {
        return res.status(404).json({ success: false, message: 'Selected bus not found.' });
      }
      record.bus = bus._id;
      record.busNumber = bus.busNumber;
    }

    const fields = [
      'maintenanceType',
      'inspectionDate',
      'serviceDescription',
      'partsReplaced',
      'maintenanceCost',
      'technicianName',
      'nextServiceDate',
      'maintenanceStatus',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        record[field] =
          field === 'maintenanceCost' ? Number(req.body[field]) : req.body[field];
      }
    });

    await record.save();

    if (record.maintenanceStatus === 'In Progress') {
      await Bus.findByIdAndUpdate(record.bus, { currentStatus: 'Under Maintenance' });
    } else if (record.maintenanceStatus === 'Completed') {
      const bus = await Bus.findById(record.bus);
      if (bus && bus.currentStatus === 'Under Maintenance') {
        bus.currentStatus = 'Active';
        await bus.save();
      }
    }

    const populated = await MaintenanceRecord.findById(record._id).populate(
      'bus',
      'busNumber busType currentStatus'
    );

    return res.json({
      success: true,
      message: 'Maintenance record updated successfully.',
      data: {
        ...populated.toObject(),
        alertInfo: computeAlertState(populated),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/maintenance/:id
const deleteMaintenanceRecord = async (req, res, next) => {
  try {
    const record = await MaintenanceRecord.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Maintenance record not found.' });
    }
    return res.json({
      success: true,
      message: 'Maintenance record deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMaintenanceRecords,
  createMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
  computeAlertState,
};
