const express = require('express');
const radarController = require('./radar.controller');

const router = express.Router();

router.get('/', radarController.getRadarData);

module.exports = router;
