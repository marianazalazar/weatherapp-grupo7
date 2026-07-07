const express = require('express');
const noticiasController = require('./noticias.controller');

const router = express.Router();

router.get('/', noticiasController.getNoticias);

module.exports = router;
