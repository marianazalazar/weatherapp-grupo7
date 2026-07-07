const Favorito = require('./favoritos.model');

const memoryFavoritos = [];

class FavoritosRepository {
  async getByUser(userId) {
    if (!global.dbConnected) {
      return memoryFavoritos
        .filter(item => item.userId === userId)
        .map(({ userId, ...rest }) => rest);
    }

    return Favorito.find({ userId }).sort({ createdAt: -1 }).lean();
  }

  async findByUserAndUrl(userId, url) {
    if (!global.dbConnected) {
      return memoryFavoritos.find(item => item.userId === userId && item.url === url) || null;
    }

    return Favorito.findOne({ userId, url }).lean();
  }

  async create(userId, noticia) {
    const favoritoData = {
      userId,
      url: noticia.url,
      titulo: noticia.titulo,
      imagen: noticia.imagen || '',
      fuente: noticia.fuente || ''
    };

    if (!global.dbConnected) {
      const existing = memoryFavoritos.find(item => item.userId === userId && item.url === noticia.url);
      if (existing) return existing;

      const newFavorito = { ...favoritoData, createdAt: new Date() };
      memoryFavoritos.push(newFavorito);
      return newFavorito;
    }

    const favorito = new Favorito(favoritoData);
    return favorito.save();
  }

  async removeByUserAndUrl(userId, url) {
    if (!global.dbConnected) {
      const index = memoryFavoritos.findIndex(item => item.userId === userId && item.url === url);
      if (index === -1) return null;
      return memoryFavoritos.splice(index, 1)[0];
    }

    return Favorito.findOneAndDelete({ userId, url }).lean();
  }
}

module.exports = new FavoritosRepository();
