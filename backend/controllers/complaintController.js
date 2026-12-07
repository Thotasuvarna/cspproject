const Complaint = require('../models/Complaint');
const Bus = require('../models/Bus');
const { generateComplaintId } = require('../utils/generateComplaintId');

// POST /api/complaints (Public)
const createComplaint = async (req, res, next) => {
  try {
    const busNumberNormalized = String(req.body.busNumber || '')
      .trim()
      .toUpperCase();
    const matchedBus = await Bus.findOne({ busNumber: busNumberNormalized }).lean();
    const complaintId = await generateComplaintId();

    const complaint = await Complaint.create({
      complaintId,
      passengerName: req.body.passengerName?.trim() || 'Anonymous Passenger',
      contactNumber: req.body.contactNumber?.trim() || '',
      bus: matchedBus ? matchedBus._id : null,
      busNumber: busNumberNormalized,
      category: req.body.category,
      description: req.body.description,
      status: 'Pending',
    });

    res.status(201).json({
      success: true,
      message: `Complaint registered successfully. Your tracking ID is ${complaint.complaintId}.`,
      data: {
        complaintId: complaint.complaintId,
        busNumber: complaint.busNumber,
        category: complaint.category,
        status: complaint.status,
        createdAt: complaint.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/complaints/track/:complaintId (Public)
const trackComplaint = async (req, res, next) => {
  try {
    const trackingId = req.params.complaintId.trim().toUpperCase();
    const complaint = await Complaint.findOne({ complaintId: trackingId }).select(
      'complaintId busNumber category description status resolutionRemarks resolvedAt createdAt updatedAt'
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `No complaint found with tracking ID ${trackingId}.`,
      });
    }

    return res.json({ success: true, data: complaint });
  } catch (error) {
    return next(error);
  }
};

// GET /api/complaints (Admin)
const getComplaints = async (req, res, next) => {
  try {
    const { search, category, status } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { complaintId: regex },
        { busNumber: regex },
        { passengerName: regex },
        { description: regex },
      ];
    }

    const [complaints, total, pending, inProgress, resolved] = await Promise.all([
      Complaint.find(filter)
        .populate('bus', 'busNumber busType')
        .populate('resolvedBy', 'fullName username')
        .sort({ createdAt: -1 }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Pending' }),
      Complaint.countDocuments({ status: 'In Progress' }),
      Complaint.countDocuments({ status: 'Resolved' }),
    ]);

    res.json({
      success: true,
      summary: { total, pending, inProgress, resolved },
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/complaints/:id (Admin)
const updateComplaintStatus = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (req.body.status) {
      complaint.status = req.body.status;
    }
    if (req.body.resolutionRemarks !== undefined) {
      complaint.resolutionRemarks = req.body.resolutionRemarks;
    }

    if (complaint.status === 'Resolved') {
      complaint.resolvedBy = req.admin._id;
      complaint.resolvedAt = complaint.resolvedAt || new Date();
    } else if (complaint.status === 'In Progress') {
      complaint.resolvedBy = req.admin._id;
      complaint.resolvedAt = null;
    } else {
      complaint.resolvedAt = null;
    }

    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('bus', 'busNumber busType')
      .populate('resolvedBy', 'fullName username');

    return res.json({
      success: true,
      message: `Complaint ${complaint.complaintId} updated to ${complaint.status}.`,
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/complaints/:id (Admin)
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    return res.json({
      success: true,
      message: `Complaint ${complaint.complaintId} deleted.`,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createComplaint,
  trackComplaint,
  getComplaints,
  updateComplaintStatus,
  deleteComplaint,
};
