const favoritosRepository = require('./favoritos.repository');

class FavoritosService {
  async obtenerFavoritos(userId) {
    return favoritosRepository.getByUser(userId);
  }

  async agregarFavorito(userId, noticia) {
    if (!noticia || !noticia.url || !noticia.titulo) {
      const error = new Error('La noticia debe contener al menos URL y título');
      error.statusCode = 400;
      throw error;
    }

    const existente = await favoritosRepository.findByUserAndUrl(userId, noticia.url);
    if (existente) {
      const error = new Error('La noticia ya está en tus favoritos');
      error.statusCode = 409;
      throw error;
    }

    return favoritosRepository.create(userId, noticia);
  }

  async quitarFavorito(userId, url) {
    if (!url) {
      const error = new Error('La URL de la noticia es requerida para eliminar el favorito');
      error.statusCode = 400;
      throw error;
    }

    const eliminado = await favoritosRepository.removeByUserAndUrl(userId, url);
    if (!eliminado) {
      const error = new Error('No se encontró esa noticia en tus favoritos');
      error.statusCode = 404;
      throw error;
    }

    return eliminado;
  }
}

module.exports = new FavoritosService();
