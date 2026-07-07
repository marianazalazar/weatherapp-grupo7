const historialRepository = require('./historial.repository');

class HistorialService {
  /**
   * Retorna la lista de búsquedas para el usuario autenticado
   * @param {string} userId 
   * @returns {Promise<array>}
   */
  async getHistorial(userId) {
    return historialRepository.getByUserId(userId);
  }

  /**
   * Guarda una búsqueda en el historial y mantiene el límite de 5 elementos (FIFO)
   * @param {string} userId 
   * @param {string} ciudad 
   * @returns {Promise<object>}
   */
  async agregarBusqueda(userId, ciudad) {
    const cleanCity = ciudad.trim();
    if (!cleanCity) {
      const error = new Error('El nombre de la ciudad es requerido');
      error.statusCode = 400;
      throw error;
    }

    // Contar las búsquedas del usuario. Si es igual o mayor a 5, eliminar el registro más antiguo (FIFO)
    const count = await historialRepository.getCountByUserId(userId);
    if (count >= 5) {
      await historialRepository.deleteOldest(userId);
    }

    return historialRepository.create(userId, cleanCity);
  }
}

module.exports = new HistorialService();
