const express = require('express');
const { body } = require('express-validator');
const {
  createFeedback,
  getFeedbacks,
  reviewFeedback,
  deleteFeedback,
} = require('../controllers/feedbackController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

// Public submission
router.post(
  '/',
  [
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('message')
      .trim()
      .isLength({ min: 5 })
      .withMessage('Feedback message must be at least 5 characters'),
    validateRequest,
  ],
  createFeedback
);

// Protected Admin routes
router.get('/', protect, getFeedbacks);
router.put(
  '/:id/review',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  reviewFeedback
);
router.delete('/:id', protect, authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'), deleteFeedback);

module.exports = router;
