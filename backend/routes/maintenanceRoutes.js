const express = require('express');
const { body } = require('express-validator');
const {
  getMaintenanceRecords,
  createMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
} = require('../controllers/maintenanceController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getMaintenanceRecords);

router.post(
  '/',
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  [
    body('bus').notEmpty().withMessage('Bus selection is required'),
    body('maintenanceType').notEmpty().withMessage('Maintenance type is required'),
    body('inspectionDate').notEmpty().withMessage('Inspection date is required'),
    body('serviceDescription')
      .trim()
      .notEmpty()
      .withMessage('Service description is required'),
    body('maintenanceCost')
      .isNumeric()
      .withMessage('Maintenance cost must be a valid number'),
    body('technicianName').trim().notEmpty().withMessage('Technician name is required'),
    body('nextServiceDate').notEmpty().withMessage('Next service date is required'),
    validateRequest,
  ],
  createMaintenanceRecord
);

router.put(
  '/:id',
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  updateMaintenanceRecord
);

router.delete(
  '/:id',
  authorizeRoles('super_admin', 'depot_manager', 'maintenance_officer', 'user'),
  deleteMaintenanceRecord
);

module.exports = router;
