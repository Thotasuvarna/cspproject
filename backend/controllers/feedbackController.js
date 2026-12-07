const Feedback = require('../models/Feedback');

// POST /api/feedback (Public)
const createFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.create({
      passengerName: req.body.passengerName?.trim() || 'Anonymous Passenger',
      contactNumber: req.body.contactNumber?.trim() || '',
      busNumber: req.body.busNumber?.trim().toUpperCase() || 'GENERAL',
      routeName: req.body.routeName?.trim() || 'Polepalli Village Service',
      rating: Number(req.body.rating),
      category: req.body.category || 'Suggestion',
      message: req.body.message,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback! It has been shared with the Polepalli depot team.',
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/feedback (Admin)
const getFeedbacks = async (req, res, next) => {
  try {
    const { reviewed, category, search } = req.query;
    const filter = {};

    if (reviewed === 'true') filter.isReviewed = true;
    if (reviewed === 'false') filter.isReviewed = false;
    if (category && category !== 'All') filter.category = category;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { passengerName: regex },
        { busNumber: regex },
        { routeName: regex },
        { message: regex },
      ];
    }

    const feedbacks = await Feedback.find(filter)
      .populate('reviewedBy', 'fullName username')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: feedbacks.length, data: feedbacks });
  } catch (error) {
    next(error);
  }
};

// PUT /api/feedback/:id/review (Admin)
const reviewFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback entry not found.' });
    }

    feedback.isReviewed = req.body.isReviewed !== undefined ? req.body.isReviewed : true;
    feedback.adminNotes = req.body.adminNotes !== undefined ? req.body.adminNotes : feedback.adminNotes;
    feedback.reviewedBy = feedback.isReviewed ? req.admin._id : null;
    feedback.reviewedAt = feedback.isReviewed ? new Date() : null;

    await feedback.save();

    const populated = await Feedback.findById(feedback._id).populate(
      'reviewedBy',
      'fullName username'
    );

    return res.json({
      success: true,
      message: feedback.isReviewed ? 'Feedback marked as reviewed.' : 'Feedback marked as unreviewed.',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/feedback/:id (Admin)
const deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback entry not found.' });
    }
    return res.json({ success: true, message: 'Feedback deleted.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createFeedback, getFeedbacks, reviewFeedback, deleteFeedback };
