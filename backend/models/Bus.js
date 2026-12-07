const mongoose = require('mongoose');

const busSchema = new mongoose.Schema(
  {
    busNumber: {
      type: String,
      required: [true, 'Bus number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    busType: {
      type: String,
      required: [true, 'Bus type is required'],
      enum: ['Palle Velugu', 'Express', 'Ultra Deluxe', 'Super Luxury', 'Metro Express'],
      default: 'Palle Velugu',
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      default: null,
    },
    driverName: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true,
    },
    conductorName: {
      type: String,
      required: [true, 'Conductor name is required'],
      trim: true,
    },
    registrationDate: {
      type: Date,
      required: [true, 'Registration date is required'],
    },
    currentStatus: {
      type: String,
      enum: ['Active', 'Under Maintenance', 'Inactive', 'Breakdown'],
      default: 'Active',
    },
    seatingCapacity: {
      type: Number,
      default: 48,
      min: 10,
      max: 80,
    },
    depotName: {
      type: String,
      default: 'Polepalli Sub-Depot',
      trim: true,
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'Buses',
  }
);

busSchema.index({ currentStatus: 1 });
busSchema.index({ route: 1 });
busSchema.index({ busType: 1 });

module.exports = mongoose.model('Bus', busSchema);
