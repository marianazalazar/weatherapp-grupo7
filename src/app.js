const express = require('express');
const cors = require('cors');
const path = require('path');
const errorHandler = require('./middlewares/error');
const app = express();

// Middlewares base
app.use(cors());
app.use(express.json());

// Ruta de salud de la API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Servidor de WeatherApp en funcionamiento' });
});

// Rutas
app.use('/api/auth', require('./auth/auth.routes'));
app.use('/api/clima', require('./clima/clima.routes'));
app.use('/api/noticias', require('./noticias/noticias.routes'));
app.use('/api/radar', require('./radar/radar.routes'));
app.use('/api/historial', require('./historial/historial.routes'));
app.use('/api/favoritos', require('./favoritos/favoritos.routes'));
app.use('/api', require('./clima/geo.routes'));

// Sirve el frontend de React ya compilado
app.use(express.static(path.join(__dirname, '../dist')));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// Manejador global de errores (debe ser el último middleware registrado)
app.use(errorHandler);

module.exports = app;
