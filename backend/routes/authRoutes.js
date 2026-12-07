const express = require('express');
const { body } = require('express-validator');
const {
  registerUser,
  loginAdmin,
  demoLogin,
  getMe,
  updateSettings,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/errorMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('username')
      .trim()
      .isLength({ min: 3 })
      .withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Valid email address is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    validateRequest,
  ],
  registerUser
);

router.post(
  '/login',
  [
    body('identifier').trim().notEmpty().withMessage('Username or email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validateRequest,
  ],
  loginAdmin
);

router.post('/demo-login', demoLogin);

router.get('/me', protect, getMe);
router.put('/settings', protect, updateSettings);

module.exports = router;
