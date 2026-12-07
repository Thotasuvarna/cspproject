const mongoose = require('mongoose');

const breakdownSchema = new mongoose.Schema(
  {
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bus',
      required: [true, 'Bus reference is required'],
    },
    busNumber: {
      type: String,
      required: [true, 'Bus number is required'],
      trim: true,
      uppercase: true,
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      default: null,
    },
    breakdownLocation: {
      type: String,
      required: [true, 'Breakdown location is required'],
      trim: true,
    },
    breakdownDate: {
      type: Date,
      required: [true, 'Breakdown date is required'],
      default: Date.now,
    },
    problemDescription: {
      type: String,
      required: [true, 'Problem description is required'],
      trim: true,
    },
    repairStatus: {
      type: String,
      enum: ['Reported', 'Repairing', 'Repaired'],
      default: 'Reported',
    },
    repairCompletionDetails: {
      type: String,
      trim: true,
      default: '',
    },
    repairedAt: {
      type: Date,
      default: null,
    },
    assignedTechnician: {
      type: String,
      trim: true,
      default: 'Unassigned',
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'Breakdowns',
  }
);

breakdownSchema.index({ bus: 1, breakdownDate: -1 });
breakdownSchema.index({ repairStatus: 1 });

module.exports = mongoose.model('Breakdown', breakdownSchema);
