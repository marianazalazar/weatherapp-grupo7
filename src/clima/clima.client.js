const axios = require('axios');
const env = require('../config/env');
const mockData = require('../utils/mockData');

class ClimaClient {
  /**
   * Obtiene la información del clima completo (actual, horas, 7 días y alertas)
   * @param {string} ciudad 
   * @returns {Promise<object>}
   */
  async getClimaCompleto(ciudad) {
    const provider = env.WEATHER_PROVIDER;

    if (provider === 'mock') {
      return this._getMockData(ciudad);
    }

    if (provider === 'weatherapi') {
      return this._getWeatherAPI(ciudad);
    }

    if (provider === 'openweather') {
      return this._getOpenWeather(ciudad);
    }

    throw new Error(`Proveedor de clima no soportado: ${provider}`);
  }

  /**
   * Retorna datos mockeados simulando una llamada real
   */
  _getMockData(ciudad) {
    const actual = mockData.getMockWeather(ciudad);
    const horas = mockData.getMockForecastHours(ciudad);
    const dias = mockData.getMockForecastDays(ciudad);
    return {
      ciudad: actual.ciudad,
      actual: {
        temp: actual.temperatura,
        sensacion: actual.sensacionTermica,
        humedad: actual.humedad,
        uv: actual.uv,
        viento: actual.viento,
        condicion: actual.condicion
      },
      horas,
      dias,
      alertas: actual.alertas
    };
  }

  /**
   * Conexión con WeatherAPI
   */
  async _getWeatherAPI(ciudad) {
    const url = `http://api.weatherapi.com/v1/forecast.json?key=${env.WEATHER_API_KEY}&q=${encodeURIComponent(ciudad)}&days=7&lang=es&alerts=yes`;
    try {
      const response = await axios.get(url);
      const data = response.data;

      const actual = {
        temp: Math.round(data.current.temp_c),
        sensacion: Math.round(data.current.feelslike_c),
        humedad: data.current.humidity,
        uv: data.current.uv,
        viento: {
          velocidad: Math.round(data.current.wind_kph),
          direccion: data.current.wind_dir
        },
        condicion: {
          text: data.current.condition.text,
          code: data.current.condition.code,
          icon: data.current.condition.icon.startsWith('//') ? `https:${data.current.condition.icon}` : data.current.condition.icon
        }
      };

      const horas = (data.forecast?.forecastday?.[0]?.hour || []).map(h => ({
        hora: h.time.split(' ')[1], // Extrae "HH:MM" de "YYYY-MM-DD HH:MM"
        temperatura: Math.round(h.temp_c),
        condicion: {
          text: h.condition.text,
          code: h.condition.code,
          icon: h.condition.icon.startsWith('//') ? `https:${h.condition.icon}` : h.condition.icon
        },
        probabilidadLluvia: h.chance_of_rain || 0
      }));

      const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const dias = (data.forecast?.forecastday || []).map(d => {
        const dateObj = new Date(d.date + 'T00:00:00');
        return {
          fecha: d.date,
          diaSemana: diasSemana[dateObj.getDay()],
          tempMin: Math.round(d.day.mintemp_c),
          tempMax: Math.round(d.day.maxtemp_c),
          condicion: {
            text: d.day.condition.text,
            code: d.day.condition.code,
            icon: d.day.condition.icon.startsWith('//') ? `https:${d.day.condition.icon}` : d.day.condition.icon
          }
        };
      });

      const alertas = (data.alerts?.alert || []).map(a => ({
        evento: a.event,
        descripcion: a.desc,
        severidad: a.severity || 'Moderate'
      }));

      return {
        ciudad: data.location.name,
        actual,
        horas,
        dias,
        alertas
      };
    } catch (error) {
      console.error('Error al llamar a WeatherAPI:', error.response?.data || error.message);
      const err = new Error(error.response?.data?.error?.message || 'Error al obtener clima de WeatherAPI');
      err.statusCode = error.response?.status || 500;
      throw err;
    }
  }

  /**
   * Conexión con OpenWeather Map
   */
  async _getOpenWeather(ciudad) {
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ciudad)}&appid=${env.WEATHER_API_KEY}&units=metric&lang=es`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(ciudad)}&appid=${env.WEATHER_API_KEY}&units=metric&lang=es`;

    try {
      const [currentRes, forecastRes] = await Promise.all([
        axios.get(currentUrl),
        axios.get(forecastUrl)
      ]);

      const cur = currentRes.data;
      const fore = forecastRes.data;

      const actual = {
        temp: Math.round(cur.main.temp),
        sensacion: Math.round(cur.main.feels_like),
        humedad: cur.main.humidity,
        uv: 0, // No disponible de forma simple y gratuita en endpoints estándar
        viento: {
          velocidad: Math.round(cur.wind.speed * 3.6), // Convertir m/s a km/h
          direccion: this._degToCompass(cur.wind.deg)
        },
        condicion: {
          text: cur.weather[0].description,
          code: cur.weather[0].id,
          icon: `https://openweathermap.org/img/wn/${cur.weather[0].icon}@2x.png`
        }
      };

      // Mapear las 24 horas del pronóstico (OpenWeather nos da cada 3 horas, tomamos 8 registros para cubrir 24h)
      const horas = fore.list.slice(0, 8).map(h => {
        const time = new Date(h.dt * 1000);
        return {
          hora: `${String(time.getHours()).padStart(2, '0')}:00`,
          temperatura: Math.round(h.main.temp),
          condicion: {
            text: h.weather[0].description,
            code: h.weather[0].id,
            icon: `https://openweathermap.org/img/wn/${h.weather[0].icon}@2x.png`
          },
          probabilidadLluvia: Math.round((h.pop || 0) * 100)
        };
      });

      // Mapear 7 días (agrupamos por fecha las mediciones de 3 horas de OpenWeather)
      const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const diasMap = {};
      fore.list.forEach(h => {
        const dateStr = h.dt_txt.split(' ')[0];
        if (!diasMap[dateStr]) {
          diasMap[dateStr] = {
            temps: [],
            condiciones: []
          };
        }
        diasMap[dateStr].temps.push(h.main.temp);
        diasMap[dateStr].condiciones.push(h.weather[0]);
      });

      const dias = Object.keys(diasMap).slice(0, 7).map(dateStr => {
        const dateObj = new Date(dateStr + 'T00:00:00');
        const temps = diasMap[dateStr].temps;
        const condiciones = diasMap[dateStr].condiciones;
        const cond = condiciones[Math.floor(condiciones.length / 2)] || condiciones[0];

        return {
          fecha: dateStr,
          diaSemana: diasSemana[dateObj.getDay()],
          tempMin: Math.round(Math.min(...temps)),
          tempMax: Math.round(Math.max(...temps)),
          condicion: {
            text: cond.description,
            code: cond.id,
            icon: `https://openweathermap.org/img/wn/${cond.icon}@2x.png`
          }
        };
      });

      return {
        ciudad: cur.name,
        actual,
        horas,
        dias,
        alertas: [] // OpenWeather estándar no incluye alertas en este endpoint gratuito
      };
    } catch (error) {
      console.error('Error al llamar a OpenWeather:', error.response?.data || error.message);
      const err = new Error(error.response?.data?.message || 'Error al obtener clima de OpenWeather');
      err.statusCode = error.response?.status || 500;
      throw err;
    }
  }

  /**
   * Convierte grados a puntos cardinales
   */
  _degToCompass(num) {
    const val = Math.floor((num / 22.5) + 0.5);
    const arr = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return arr[(val % 16)];
  }

  /**
   * Buscar ciudades por consulta de texto (geocodificación directa)
   * @param {string} query 
   * @returns {Promise<array>}
   */
  async buscarCiudades(query) {
    const provider = env.WEATHER_PROVIDER;
    if (provider === 'mock') {
      if (!query) return [];
      const cities = [
        { name: 'Buenos Aires', region: 'Capital Federal', country: 'Argentina', lat: -34.6037, lon: -58.3816 },
        { name: 'Santiago', region: 'Región Metropolitana', country: 'Chile', lat: -33.4489, lon: -70.6693 },
        { name: 'Madrid', region: 'Madrid', country: 'España', lat: 40.4168, lon: -3.7038 },
        { name: 'Bogotá', region: 'Cundinamarca', country: 'Colombia', lat: 4.7110, lon: -74.0721 },
        { name: 'México DF', region: 'Distrito Federal', country: 'México', lat: 19.4326, lon: -99.1332 },
        { name: 'Lima', region: 'Lima', country: 'Perú', lat: -12.0464, lon: -77.0428 },
        { name: 'Montevideo', region: 'Montevideo', country: 'Uruguay', lat: -34.9011, lon: -56.1645 },
        { name: 'São Paulo', region: 'São Paulo', country: 'Brasil', lat: -23.5505, lon: -46.6333 },
      ];
      return cities.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
    }

    if (provider === 'weatherapi') {
      const url = `http://api.weatherapi.com/v1/search.json?key=${env.WEATHER_API_KEY}&q=${encodeURIComponent(query)}`;
      const response = await axios.get(url);
      return response.data.map(item => ({
        name: item.name,
        region: item.region,
        country: item.country,
        lat: item.lat,
        lon: item.lon
      }));
    }

    if (provider === 'openweather') {
      const url = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${env.WEATHER_API_KEY}`;
      const response = await axios.get(url);
      return response.data.map(item => ({
        name: item.name,
        region: item.state || '',
        country: item.country,
        lat: item.lat,
        lon: item.lon
      }));
    }

    throw new Error(`Proveedor de geocodificación no soportado: ${provider}`);
  }

  /**
   * Obtener ciudad por latitud y longitud (geocodificación inversa)
   * @param {number} lat 
   * @param {number} lon 
   * @returns {Promise<object>}
   */
  async obtenerUbicacion(lat, lon) {
    const provider = env.WEATHER_PROVIDER;
    if (provider === 'mock') {
      return {
        name: 'Buenos Aires',
        region: 'Capital Federal',
        country: 'Argentina',
        lat: parseFloat(lat),
        lon: parseFloat(lon)
      };
    }

    if (provider === 'weatherapi') {
      const url = `http://api.weatherapi.com/v1/search.json?key=${env.WEATHER_API_KEY}&q=${lat},${lon}`;
      const response = await axios.get(url);
      if (response.data.length === 0) {
        throw new Error('Ubicación no encontrada');
      }
      const item = response.data[0];
      return {
        name: item.name,
        region: item.region,
        country: item.country,
        lat: item.lat,
        lon: item.lon
      };
    }

    if (provider === 'openweather') {
      const url = `http://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${env.WEATHER_API_KEY}`;
      const response = await axios.get(url);
      if (response.data.length === 0) {
        throw new Error('Ubicación no encontrada');
      }
      const item = response.data[0];
      return {
        name: item.name,
        region: item.state || '',
        country: item.country,
        lat: item.lat,
        lon: item.lon
      };
    }

    throw new Error(`Proveedor de geocodificación no soportado: ${provider}`);
  }
}

module.exports = new ClimaClient();
