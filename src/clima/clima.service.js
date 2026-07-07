const climaClient = require('./clima.client');
const cache = require('../utils/cache');

class ClimaService {
  /**
   * Obtiene la información completa del clima para una ciudad (con caché de 10 min)
   * @param {string} ciudad 
   * @returns {Promise<object>}
   */
  async getClimaCompleto(ciudad) {
    const cacheKey = `weather_${ciudad.toLowerCase().trim()}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      console.log(`🎯 Retornando clima de caché para: ${ciudad}`);
      return cachedData;
    }

    console.log(`🌐 Consultando clima fresco de API para: ${ciudad}`);
    const data = await climaClient.getClimaCompleto(ciudad);
    
    // Guardar en caché por 10 minutos (600 segundos)
    cache.set(cacheKey, data, 600);
    return data;
  }

  /**
   * Determina la ropa recomendada según la temperatura
   * @param {number} temp 
   * @returns {object}
   */
  getRopaRecomendada(temp) {
    if (temp >= 28) {
      return {
        categoria: 'Ropa muy liviana',
        prendas: ['Shorts', 'Remera de mangas cortas', 'Gorra', 'Lentes de sol'],
        consejo: 'Hace mucho calor. Prioriza ropa de telas frescas y de colores claros.'
      };
    } else if (temp >= 20) {
      return {
        categoria: 'Remera + Jeans',
        prendas: ['Remera', 'Jeans o pantalones livianos', 'Calzado liviano'],
        consejo: 'El clima está agradable y templado. Ideal para vestirse cómodo.'
      };
    } else if (temp >= 10) {
      return {
        categoria: 'Campera liviana o abrigo intermedio',
        prendas: ['Campera liviana o sweater', 'Remera de mangas largas', 'Pantalones abrigados'],
        consejo: 'Está un poco fresco. Conviene tener un abrigo a mano para cuando baje la temperatura.'
      };
    } else {
      return {
        categoria: 'Abrigo fuerte, bufanda, guantes',
        prendas: ['Campera gruesa o camperón', 'Bufanda', 'Guantes', 'Gorro de lana'],
        consejo: 'Hace frío intenso. Sal bien abrigado e intenta no exponerte demasiado al aire libre.'
      };
    }
  }

  /**
   * Genera consejos específicos del clima basados en condiciones
   * @param {object} actual 
   * @returns {array}
   */
  getConsejos(actual) {
    const consejos = [];

    // Consejo de Humedad
    if (actual.humedad > 80) {
      consejos.push({
        tipo: 'Humedad',
        mensaje: 'Humedad elevada. Mantente hidratado y evita actividades físicas intensas a la intemperie.'
      });
    }

    // Consejo de UV
    if (actual.uv >= 6) {
      consejos.push({
        tipo: 'Radiación UV',
        mensaje: 'Índice UV perjudicial. Es indispensable usar protector solar (FPS 30+), gorra y evitar el sol directo del mediodía.'
      });
    }

    // Consejo de Viento
    if (actual.viento && actual.viento.velocidad > 40) {
      consejos.push({
        tipo: 'Viento fuerte',
        mensaje: 'Vientos intensos detectados. Asegura objetos sueltos y evita caminar debajo de árboles o cableados.'
      });
    }

    // Consejo de lluvia o nieve
    const condicionTexto = (actual.condicion?.text || '').toLowerCase();
    if (condicionTexto.includes('lluvia') || condicionTexto.includes('llovizna') || condicionTexto.includes('tormenta')) {
      consejos.push({
        tipo: 'Precipitaciones',
        mensaje: 'Lluvia en curso o aproximándose. No olvides tu paraguas y usa calzado impermeable.'
      });
    } else if (condicionTexto.includes('nieve') || condicionTexto.includes('aguanieve')) {
      consejos.push({
        tipo: 'Nieve',
        mensaje: 'Nevadas detectadas. Conduce con extrema precaución, usa neumáticos adecuados y abrígate bien.'
      });
    }

    // Si no hay consejos específicos, agregar uno genérico
    if (consejos.length === 0) {
      consejos.push({
        tipo: 'General',
        mensaje: 'Condiciones climáticas estables. ¡Disfruta de tu día!'
      });
    }

    return consejos;
  }
}

module.exports = new ClimaService();
