const HistorialBusqueda = require('./historial.model');

// Almacén de historial en memoria (fallback)
const memoryHistory = [];

class HistorialRepository {
  /**
   * Obtener el historial completo de un usuario ordenado de más reciente a más antiguo
   * @param {string} userId 
   * @returns {Promise<array>}
   */
  async getByUserId(userId) {
    if (!global.dbConnected) {
      return memoryHistory
        .filter(item => item.userId === userId)
        .sort((a, b) => b.fecha - a.fecha);
    }
    return HistorialBusqueda.find({ userId })
      .sort({ fecha: -1 });
  }

  /**
   * Crear un nuevo registro de búsqueda
   * @param {string} userId 
   * @param {string} ciudad 
   * @returns {Promise<object>}
   */
  async create(userId, ciudad) {
    if (!global.dbConnected) {
      const newItem = {
        _id: `mem_hist_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        userId,
        ciudad: ciudad.trim(),
        fecha: new Date()
      };
      memoryHistory.push(newItem);
      return newItem;
    }
    return HistorialBusqueda.create({ userId, ciudad });
  }

  /**
   * Contar cuántas búsquedas guardadas tiene un usuario
   * @param {string} userId 
   * @returns {Promise<number>}
   */
  async getCountByUserId(userId) {
    if (!global.dbConnected) {
      return memoryHistory.filter(item => item.userId === userId).length;
    }
    return HistorialBusqueda.countDocuments({ userId });
  }

  /**
   * Eliminar el registro más antiguo del historial de un usuario (FIFO)
   * @param {string} userId 
   * @returns {Promise<void>}
   */
  async deleteOldest(userId) {
    if (!global.dbConnected) {
      const userItems = memoryHistory
        .filter(item => item.userId === userId)
        .sort((a, b) => a.fecha - b.fecha); // Orden ascendente: el más antiguo primero
      
      if (userItems.length > 0) {
        const oldestId = userItems[0]._id;
        const index = memoryHistory.findIndex(item => item._id === oldestId);
        if (index !== -1) {
          memoryHistory.splice(index, 1);
        }
      }
      return;
    }
    const oldest = await HistorialBusqueda.findOne({ userId })
      .sort({ fecha: 1 });
    if (oldest) {
      await HistorialBusqueda.findByIdAndDelete(oldest._id);
    }
  }
}

module.exports = new HistorialRepository();
