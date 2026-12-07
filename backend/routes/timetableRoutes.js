const express = require('express');
const { body } = require('express-validator');
const {
  getTimetables,
  createTimetable,
  updateTimetable,
  deleteTimetable,
} = require('../controllers/timetableController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.get('/', getTimetables);

router.post(
  '/',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  [
    body('bus').notEmpty().withMessage('Bus selection is required'),
    body('route').notEmpty().withMessage('Route selection is required'),
    body('departureTime').trim().notEmpty().withMessage('Departure time is required'),
    body('arrivalTime').trim().notEmpty().withMessage('Arrival time is required'),
    validateRequest,
  ],
  createTimetable
);

router.put(
  '/:id',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  updateTimetable
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  deleteTimetable
);

module.exports = router;
