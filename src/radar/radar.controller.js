const radarService = require('./radar.service');

class RadarController {
  /**
   * Obtener configuración de radar
   */
  async getRadarData(req, res, next) {
    try {
      const config = await radarService.getRadarConfig();
      return res.json({
        success: true,
        data: config
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new RadarController();
