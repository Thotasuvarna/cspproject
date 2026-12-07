const express = require('express');
const { getDashboardOverview, getAnalytics } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/overview', getDashboardOverview);
router.get('/analytics', getAnalytics);

module.exports = router;
