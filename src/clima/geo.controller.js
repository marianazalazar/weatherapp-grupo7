const climaClient = require('./clima.client');

class GeoController {
  /**
   * Buscar ciudades por query de texto
   */
  async buscarCiudades(req, res, next) {
    try {
      const { query } = req.query;
      if (!query) {
        return res.status(400).json({
          success: false,
          error: { message: 'El parámetro de consulta "query" es requerido.' }
        });
      }
      const resultados = await climaClient.buscarCiudades(query);
      return res.json({
        success: true,
        data: resultados
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Obtener ubicación a partir de latitud y longitud
   */
  async obtenerUbicacion(req, res, next) {
    try {
      const { lat, lon } = req.query;
      if (!lat || !lon) {
        return res.status(400).json({
          success: false,
          error: { message: 'Los parámetros "lat" y "lon" son requeridos.' }
        });
      }
      const resultado = await climaClient.obtenerUbicacion(lat, lon);
      return res.json({
        success: true,
        data: resultado
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new GeoController();
