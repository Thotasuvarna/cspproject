const express = require('express');
const { body } = require('express-validator');
const {
  createComplaint,
  trackComplaint,
  getComplaints,
  updateComplaintStatus,
  deleteComplaint,
} = require('../controllers/complaintController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

// Public routes
router.post(
  '/',
  [
    body('busNumber').trim().notEmpty().withMessage('Bus number is required'),
    body('category').notEmpty().withMessage('Complaint category is required'),
    body('description')
      .trim()
      .isLength({ min: 10 })
      .withMessage('Complaint description must be at least 10 characters'),
    validateRequest,
  ],
  createComplaint
);

router.get('/track/:complaintId', trackComplaint);

// Protected Admin routes
router.get('/', protect, getComplaints);
router.put(
  '/:id',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  updateComplaintStatus
);
router.delete('/:id', protect, authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'), deleteComplaint);

module.exports = router;
