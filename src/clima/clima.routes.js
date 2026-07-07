const express = require('express');
const climaController = require('./clima.controller');

const router = express.Router();

router.get('/:ciudad', climaController.getClimaActual);
router.get('/:ciudad/horas', climaController.getPronosticoHoras);
router.get('/:ciudad/7dias', climaController.getPronosticoDias);
router.get('/:ciudad/ropa', climaController.getRopaRecomendada);
router.get('/:ciudad/consejos', climaController.getConsejos);
router.get('/:ciudad/alertas', climaController.getAlertas);

module.exports = router;
