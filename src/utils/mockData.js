// Proveedor de datos simulados para pruebas y desarrollo sin API keys reales.

/**
   * Generador de números pseudoaleatorios basados en una semilla (string)
   * Permite que las respuestas de una ciudad sean consistentes.
   * @param {string} seedString 
   * @returns {function}
   */
const getSeededRandom = (seedString) => {
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = seedString.charCodeAt(i) + ((hash << 5) - hash);
  }
  return () => {
    const x = Math.sin(hash++) * 10000;
    return x - Math.floor(x);
  };
};

/**
 * Obtener clima mockeado para una ciudad
 * @param {string} cityName 
 * @returns {object}
 */
const getMockWeather = (cityName) => {
  const random = getSeededRandom(cityName.toLowerCase());
  
  const baseTemp = Math.round(5 + random() * 30); // 5°C a 35°C
  const humidity = Math.round(30 + random() * 65); // 30% a 95%
  const uvIndex = Math.round(random() * 11);
  const windSpeed = Math.round(random() * 65); // km/h
  const conditionCode = Math.floor(random() * 4); // 0: Soleado, 1: Nublado, 2: Lluvioso, 3: Nieve
  
  const conditions = [
    { text: 'Soleado', code: 1000, icon: 'https://cdn.weatherapi.com/weather/64x64/day/113.png' },
    { text: 'Parcialmente nublado', code: 1003, icon: 'https://cdn.weatherapi.com/weather/64x64/day/116.png' },
    { text: 'Lluvia moderada', code: 1189, icon: 'https://cdn.weatherapi.com/weather/64x64/day/296.png' },
    { text: 'Nieve ligera', code: 1213, icon: 'https://cdn.weatherapi.com/weather/64x64/day/326.png' }
  ];
  
  const condition = conditions[conditionCode];
  
  // Agregar alertas si el viento es fuerte o el UV es muy alto o hay nieve
  const alertas = [];
  if (windSpeed > 45) {
    alertas.push({
      evento: 'Alerta de vientos fuertes',
      descripcion: `Se esperan ráfagas de hasta ${windSpeed} km/h en ${cityName}. Evite actividades al aire libre.`,
      severidad: 'Moderate'
    });
  }
  if (uvIndex >= 8) {
    alertas.push({
      evento: 'Índice UV Extremo',
      descripcion: `Índice UV de ${uvIndex} registrado en ${cityName}. Se recomienda protección solar alta.`,
      severidad: 'Moderate'
    });
  }
  if (condition.text.includes('Lluvia') && humidity > 85) {
    alertas.push({
      evento: 'Tormenta Eléctrica',
      descripcion: `Probabilidad de descargas eléctricas y lluvia intensa en ${cityName}.`,
      severidad: 'Severe'
    });
  }

  return {
    ciudad: cityName,
    temperatura: baseTemp,
    sensacionTermica: Math.round(baseTemp + (humidity > 70 ? 2 : -1)),
    humedad: humidity,
    uv: uvIndex,
    viento: {
      velocidad: windSpeed,
      direccion: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.floor(random() * 8)]
    },
    condicion: condition,
    alertas: alertas
  };
};

/**
 * Obtener pronóstico de horas mockeado
 * @param {string} cityName 
 * @returns {array}
 */
const getMockForecastHours = (cityName) => {
  const random = getSeededRandom(cityName.toLowerCase() + '_hours');
  const hours = [];
  const baseWeather = getMockWeather(cityName);
  
  for (let i = 0; i < 24; i++) {
    const tempOffset = Math.sin((i - 6) / 24 * 2 * Math.PI) * 5; // Más cálido a las 14hs, frío a las 06hs
    const temp = Math.round(baseWeather.temperatura + tempOffset);
    hours.push({
      hora: `${String(i).padStart(2, '0')}:00`,
      temperatura: temp,
      condicion: getMockWeather(cityName + '_' + i).condicion,
      probabilidadLluvia: baseWeather.condicion.text.includes('Lluvia') ? Math.round(50 + random() * 45) : Math.round(random() * 25)
    });
  }
  return hours;
};

/**
 * Obtener pronóstico de 7 días mockeado
 * @param {string} cityName 
 * @returns {array}
 */
const getMockForecastDays = (cityName) => {
  const random = getSeededRandom(cityName.toLowerCase() + '_7days');
  const days = [];
  const baseWeather = getMockWeather(cityName);
  const weekDays = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + i);
    const dayName = weekDays[futureDate.getDay()];
    
    const minTemp = Math.round(baseWeather.temperatura - 4 - random() * 6);
    const maxTemp = Math.round(baseWeather.temperatura + 2 + random() * 8);
    
    days.push({
      fecha: futureDate.toISOString().split('T')[0],
      diaSemana: dayName,
      tempMin: minTemp,
      tempMax: maxTemp,
      condicion: getMockWeather(cityName + '_day_' + i).condicion
    });
  }
  return days;
};

/**
 * Obtener noticias mockeadas de clima
 * @param {string} query 
 * @returns {array}
 */
const getMockNews = (query = 'clima') => {
  return [
    {
      titulo: 'Ola de calor histórica se aproxima a la región metropolitana',
      descripcion: 'Meteorólogos advierten sobre temperaturas superiores a los 35°C durante los próximos cinco días. Se recomienda hidratación constante.',
      url: 'https://example.com/noticias/ola-de-calor',
      imagen: 'https://images.unsplash.com/photo-1504370805625-d32c54b16100?auto=format&fit=crop&w=600&q=80',
      fuente: 'Noticias Climáticas Globales',
      publicadoEn: new Date(Date.now() - 3600000).toISOString()
    },
    {
      titulo: 'Tormenta invernal causa demoras en vuelos y bloqueos de rutas',
      descripcion: 'Nevadas intensas cubren el norte del continente. Equipos de rescate trabajan a contrarreloj para despejar las vías principales.',
      url: 'https://example.com/noticias/tormenta-invernal',
      imagen: 'https://images.unsplash.com/photo-1485594050903-8e8ee7b071a8?auto=format&fit=crop&w=600&q=80',
      fuente: 'Meteorología Al Instante',
      publicadoEn: new Date(Date.now() - 7200000).toISOString()
    },
    {
      titulo: 'El fenómeno de El Niño incrementará las lluvias en la costa',
      descripcion: 'Especialistas prevén un aumento del 30% en las precipitaciones anuales, instando a las autoridades a mejorar los sistemas de drenaje.',
      url: 'https://example.com/noticias/el-nino-lluvias',
      imagen: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=600&q=80',
      fuente: 'Planeta Verde',
      publicadoEn: new Date(Date.now() - 86400000).toISOString()
    }
  ];
};

module.exports = {
  getMockWeather,
  getMockForecastHours,
  getMockForecastDays,
  getMockNews
};
