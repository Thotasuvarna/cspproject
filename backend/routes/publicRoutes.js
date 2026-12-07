const express = require('express');
const { getPolepalliOverview, searchPublicBuses } = require('../controllers/publicController');

const router = express.Router();

router.get('/polepalli-overview', getPolepalliOverview);
router.get('/buses/search', searchPublicBuses);

module.exports = router;
