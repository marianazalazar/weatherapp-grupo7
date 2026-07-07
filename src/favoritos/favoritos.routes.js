const express = require('express');
const favoritosController = require('./favoritos.controller');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/', favoritosController.getFavoritos);
router.post('/', favoritosController.addFavorito);
router.delete('/:url', favoritosController.removeFavorito);

module.exports = router;
