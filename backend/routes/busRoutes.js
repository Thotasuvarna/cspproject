const express = require('express');
const { body } = require('express-validator');
const {
  getBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
} = require('../controllers/busController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.get('/', getBuses);
router.get('/:id', getBusById);

router.post(
  '/',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  [
    body('busNumber').trim().notEmpty().withMessage('Bus number is required'),
    body('registrationNumber')
      .trim()
      .notEmpty()
      .withMessage('Registration number is required'),
    body('driverName').trim().notEmpty().withMessage('Driver name is required'),
    body('conductorName').trim().notEmpty().withMessage('Conductor name is required'),
    body('registrationDate').notEmpty().withMessage('Registration date is required'),
    validateRequest,
  ],
  createBus
);

router.put(
  '/:id',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  updateBus
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  deleteBus
);

module.exports = router;
