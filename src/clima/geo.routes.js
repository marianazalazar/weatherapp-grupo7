const express = require('express');
const geoController = require('./geo.controller');

const router = express.Router();

router.get('/buscar', geoController.buscarCiudades);
router.get('/ubicacion', geoController.obtenerUbicacion);

module.exports = router;
