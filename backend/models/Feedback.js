const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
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
    busNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'GENERAL',
    },
    routeName: {
      type: String,
      trim: true,
      default: 'Polepalli Village Service',
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },
    category: {
      type: String,
      enum: ['Service Quality', 'Timeliness', 'Cleanliness', 'Staff Conduct', 'Suggestion', 'Appreciation'],
      default: 'Suggestion',
    },
    message: {
      type: String,
      required: [true, 'Feedback message is required'],
      trim: true,
      minlength: [5, 'Feedback must be at least 5 characters'],
    },
    isReviewed: {
      type: Boolean,
      default: false,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    isDemoData: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'Feedback',
  }
);

feedbackSchema.index({ isReviewed: 1, rating: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
