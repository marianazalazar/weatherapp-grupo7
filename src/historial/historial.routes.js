const express = require('express');
const historialController = require('./historial.controller');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

// Todas las rutas del historial requieren token JWT válido
router.use(requireAuth);

router.get('/', historialController.getHistorial);
router.post('/', historialController.agregarBusqueda);

module.exports = router;
