const express = require('express');
const { body } = require('express-validator');
const {
  getRoutes,
  createRoute,
  updateRoute,
  deleteRoute,
} = require('../controllers/routeController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.get('/', getRoutes);

router.post(
  '/',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  [
    body('routeId').trim().notEmpty().withMessage('Route ID is required'),
    body('startingLocation')
      .trim()
      .notEmpty()
      .withMessage('Starting location is required'),
    body('destination').trim().notEmpty().withMessage('Destination is required'),
    body('distance').isNumeric().withMessage('Distance must be a valid number'),
    body('departureTime').trim().notEmpty().withMessage('Departure time is required'),
    body('arrivalTime').trim().notEmpty().withMessage('Arrival time is required'),
    validateRequest,
  ],
  createRoute
);

router.put(
  '/:id',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  updateRoute
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  deleteRoute
);

module.exports = router;
