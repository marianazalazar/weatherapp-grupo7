const dotenv = require('dotenv');
const path = require('path');

// Cargar variables de entorno desde el archivo .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const requiredEnv = ['MONGODB_URI', 'JWT_SECRET'];

// Validar variables básicas requeridas
for (const envName of requiredEnv) {
  if (!process.env[envName]) {
    console.error(`❌ Error de configuración: La variable de entorno ${envName} es requerida.`);
    process.exit(1);
  }
}

// Validar API keys si los proveedores no son 'mock'
const weatherProvider = process.env.WEATHER_PROVIDER || 'mock';
if (weatherProvider !== 'mock') {
  if (!process.env.WEATHER_API_KEY || process.env.WEATHER_API_KEY === 'your_weather_api_key_here') {
    console.error(`❌ Error de configuración: WEATHER_API_KEY es requerida cuando WEATHER_PROVIDER es '${weatherProvider}'.`);
    process.exit(1);
  }
}

const newsProvider = process.env.NEWS_PROVIDER || 'mock';
if (newsProvider !== 'mock') {
  if (!process.env.NEWS_API_KEY || process.env.NEWS_API_KEY === 'your_news_api_key_here') {
    console.error(`❌ Error de configuración: NEWS_API_KEY es requerida cuando NEWS_PROVIDER es '${newsProvider}'.`);
    process.exit(1);
  }
}

module.exports = {
  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  WEATHER_PROVIDER: weatherProvider,
  WEATHER_API_KEY: process.env.WEATHER_API_KEY,
  NEWS_PROVIDER: newsProvider,
  NEWS_API_KEY: process.env.NEWS_API_KEY,
  REDIS_URL: process.env.REDIS_URL || null,
};
