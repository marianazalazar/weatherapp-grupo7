const climaService = require('../clima/clima.service');

class PronosticoService {
  /**
   * Obtiene el pronóstico por horas para una ciudad
   * @param {string} ciudad 
   * @returns {Promise<array>}
   */
  async getPronosticoHoras(ciudad) {
    const data = await climaService.getClimaCompleto(ciudad);
    return data.horas;
  }

  /**
   * Obtiene el pronóstico de 7 días para una ciudad
   * @param {string} ciudad 
   * @returns {Promise<array>}
   */
  async getPronosticoDias(ciudad) {
    const data = await climaService.getClimaCompleto(ciudad);
    return data.dias;
  }
}

module.exports = new PronosticoService();
