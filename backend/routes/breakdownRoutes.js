const express = require('express');
const { body } = require('express-validator');
const {
  getBreakdowns,
  createBreakdown,
  updateBreakdown,
  deleteBreakdown,
} = require('../controllers/breakdownController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getBreakdowns);

router.post(
  '/',
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  [
    body('bus').notEmpty().withMessage('Affected bus selection is required'),
    body('breakdownLocation')
      .trim()
      .notEmpty()
      .withMessage('Breakdown location is required'),
    body('problemDescription')
      .trim()
      .notEmpty()
      .withMessage('Problem description is required'),
    validateRequest,
  ],
  createBreakdown
);

router.put(
  '/:id',
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  updateBreakdown
);

router.delete(
  '/:id',
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  deleteBreakdown
);

module.exports = router;
