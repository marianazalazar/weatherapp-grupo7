const favoritosService = require('./favoritos.service');

class FavoritosController {
  async getFavoritos(req, res, next) {
    try {
      const favoritos = await favoritosService.obtenerFavoritos(req.user.id);
      return res.json({ success: true, data: favoritos });
    } catch (error) {
      return next(error);
    }
  }

  async addFavorito(req, res, next) {
    try {
      const noticia = req.body;
      const favorito = await favoritosService.agregarFavorito(req.user.id, noticia);
      return res.status(201).json({ success: true, data: favorito });
    } catch (error) {
      return next(error);
    }
  }

  async removeFavorito(req, res, next) {
    try {
      const url = decodeURIComponent(req.params.url);
      await favoritosService.quitarFavorito(req.user.id, url);
      return res.json({ success: true, data: { url } });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new FavoritosController();
