const noticiasService = require('./noticias.service');

class NoticiasController {
  /**
   * Obtener noticias de clima
   */
  async getNoticias(req, res, next) {
    try {
      const query = req.query.q || '';
      const categoria = req.query.categoria || '';
      const news = await noticiasService.getNoticiasClimaticas({ query, categoria });
      return res.json({
        success: true,
        data: news
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new NoticiasController();
