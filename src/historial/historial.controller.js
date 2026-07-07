const historialService = require('./historial.service');

class HistorialController {
  /**
   * Obtener historial del usuario autenticado
   */
  async getHistorial(req, res, next) {
    try {
      const items = await historialService.getHistorial(req.user.id);
      return res.json({
        success: true,
        data: items
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Guardar una búsqueda en el historial
   */
  async agregarBusqueda(req, res, next) {
    try {
      const { ciudad } = req.body;
      if (!ciudad) {
        return res.status(400).json({
          success: false,
          error: { message: 'El campo "ciudad" es requerido.' }
        });
      }

      const item = await historialService.agregarBusqueda(req.user.id, ciudad);
      return res.status(201).json({
        success: true,
        data: item
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new HistorialController();
