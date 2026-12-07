const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    passengerName: {
      type: String,
      trim: true,
      default: 'Anonymous Passenger',
    },
    contactNumber: {
      type: String,
      trim: true,
      default: '',
    },
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bus',
      default: null,
    },
    busNumber: {
      type: String,
      required: [true, 'Bus number is required'],
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, 'Complaint category is required'],
      enum: [
        'Bus Delay',
        'Bus Breakdown',
        'Poor Bus Condition',
        'Staff Behaviour',
        'Irregular Timings',
        'Other',
      ],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved'],
      default: 'Pending',
    },
    resolutionRemarks: {
      type: String,
      trim: true,
      default: '',
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'Complaints',
  }
);

complaintSchema.index({ status: 1, category: 1 });
complaintSchema.index({ busNumber: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
