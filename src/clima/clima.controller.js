const climaService = require('./clima.service');
const pronosticoService = require('../pronostico/pronostico.service');

class ClimaController {
  /**
   * Obtener clima actual de una ciudad
   */
  async getClimaActual(req, res, next) {
    try {
      const { ciudad } = req.params;
      if (!ciudad) {
        return res.status(400).json({
          success: false,
          error: { message: 'La ciudad es requerida' }
        });
      }
      const data = await climaService.getClimaCompleto(ciudad);
      return res.json({
        success: true,
        data: {
          ciudad: data.ciudad,
          actual: data.actual,
          alertas: data.alertas
        }
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Obtener pronóstico de horas de una ciudad
   */
  async getPronosticoHoras(req, res, next) {
    try {
      const { ciudad } = req.params;
      if (!ciudad) {
        return res.status(400).json({
          success: false,
          error: { message: 'La ciudad es requerida' }
        });
      }
      const horas = await pronosticoService.getPronosticoHoras(ciudad);
      return res.json({
        success: true,
        data: horas
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Obtener pronóstico de 7 días de una ciudad
   */
  async getPronosticoDias(req, res, next) {
    try {
      const { ciudad } = req.params;
      if (!ciudad) {
        return res.status(400).json({
          success: false,
          error: { message: 'La ciudad es requerida' }
        });
      }
      const dias = await pronosticoService.getPronosticoDias(ciudad);
      return res.json({
        success: true,
        data: dias
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Obtener ropa recomendada según la temperatura actual de la ciudad
   */
  async getRopaRecomendada(req, res, next) {
    try {
      const { ciudad } = req.params;
      if (!ciudad) {
        return res.status(400).json({
          success: false,
          error: { message: 'La ciudad es requerida' }
        });
      }
      const data = await climaService.getClimaCompleto(ciudad);
      const recomendacion = climaService.getRopaRecomendada(data.actual.temp);
      return res.json({
        success: true,
        data: {
          temperatura: data.actual.temp,
          ...recomendacion
        }
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Obtener consejos y sugerencias según condiciones actuales de la ciudad
   */
  async getConsejos(req, res, next) {
    try {
      const { ciudad } = req.params;
      if (!ciudad) {
        return res.status(400).json({
          success: false,
          error: { message: 'La ciudad es requerida' }
        });
      }
      const data = await climaService.getClimaCompleto(ciudad);
      const consejos = climaService.getConsejos(data.actual);
      return res.json({
        success: true,
        data: consejos
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Obtener alertas climáticas vigentes para la ciudad
   */
  async getAlertas(req, res, next) {
    try {
      const { ciudad } = req.params;
      if (!ciudad) {
        return res.status(400).json({
          success: false,
          error: { message: 'La ciudad es requerida' }
        });
      }
      const data = await climaService.getClimaCompleto(ciudad);
      return res.json({
        success: true,
        data: data.alertas
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new ClimaController();
