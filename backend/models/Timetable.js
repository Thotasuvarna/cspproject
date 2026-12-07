const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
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
      required: [true, 'Route reference is required'],
    },
    startingPoint: {
      type: String,
      required: [true, 'Starting point is required'],
      trim: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    departureTime: {
      type: String,
      required: [true, 'Departure time is required'],
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: [true, 'Arrival time is required'],
      trim: true,
    },
    serviceStatus: {
      type: String,
      enum: ['On Time', 'Delayed', 'Cancelled'],
      default: 'On Time',
    },
    operatingDays: {
      type: [String],
      default: ['Daily'],
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'Timetables',
  }
);

timetableSchema.index({ busNumber: 1, departureTime: 1 });
timetableSchema.index({ startingPoint: 1, destination: 1 });
timetableSchema.index({ serviceStatus: 1 });

module.exports = mongoose.model('Timetable', timetableSchema);
