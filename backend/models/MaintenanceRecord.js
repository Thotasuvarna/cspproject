const mongoose = require('mongoose');

const maintenanceRecordSchema = new mongoose.Schema(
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
    maintenanceType: {
      type: String,
      required: [true, 'Maintenance type is required'],
      enum: [
        'Routine Inspection',
        'Periodic Servicing',
        'Engine Repair',
        'Brake & Tyre Service',
        'Electrical Repair',
        'Body & Suspension',
        'Emergency Repair',
      ],
    },
    inspectionDate: {
      type: Date,
      required: [true, 'Inspection date is required'],
    },
    serviceDescription: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    partsReplaced: {
      type: String,
      trim: true,
      default: 'None',
    },
    maintenanceCost: {
      type: Number,
      required: [true, 'Maintenance cost is required'],
      min: [0, 'Maintenance cost cannot be negative'],
    },
    technicianName: {
      type: String,
      required: [true, 'Technician name is required'],
      trim: true,
    },
    nextServiceDate: {
      type: Date,
      required: [true, 'Next service date is required'],
    },
    maintenanceStatus: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Completed', 'Overdue'],
      default: 'Scheduled',
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'MaintenanceRecords',
  }
);

maintenanceRecordSchema.index({ bus: 1, inspectionDate: -1 });
maintenanceRecordSchema.index({ nextServiceDate: 1 });
maintenanceRecordSchema.index({ maintenanceStatus: 1 });

module.exports = mongoose.model('MaintenanceRecord', maintenanceRecordSchema);
