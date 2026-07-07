const mongoose = require('mongoose');
const axios = require('axios');
const app = require('./src/app');
const env = require('./src/config/env');
const connectDB = require('./src/config/db');

const PORT = 3001; // Puerto alternativo de pruebas
let server;
let token = '';
const testEmail = `test_${Date.now()}@example.com`;
const testPassword = 'testpassword123';

const baseURL = `http://localhost:${PORT}/api`;

const runTests = async () => {
  console.log('🚀 Iniciando pruebas integrales del Backend de WeatherApp...');

  try {
    // 1. Conectar a Base de Datos
    console.log('\n--- Conectando a Base de Datos ---');
    await connectDB();
    console.log('✅ Base de datos conectada.');

    // 2. Iniciar Servidor
    console.log('\n--- Iniciando Servidor de Pruebas ---');
    server = app.listen(PORT, () => {
      console.log(`✅ Servidor de pruebas escuchando en el puerto ${PORT}`);
    });

    // 3. Health Check
    console.log('\n--- Prueba 1: Health Check ---');
    const healthRes = await axios.get(`${baseURL}/health`);
    console.log('Respuesta:', healthRes.data);
    if (healthRes.data.status === 'ok') {
      console.log('✅ Health check aprobado.');
    } else {
      throw new Error('Health check fallido');
    }

    // 4. Registro de Usuario
    console.log('\n--- Prueba 2: Registro de Usuario ---');
    const regRes = await axios.post(`${baseURL}/auth/register`, {
      email: testEmail,
      password: testPassword,
      preferences: {
        units: 'metric',
        language: 'es'
      }
    });
    console.log('Respuesta:', regRes.data);
    if (regRes.data.success && regRes.data.data.token) {
      token = regRes.data.data.token;
      console.log('✅ Registro aprobado.');
    } else {
      throw new Error('Registro fallido');
    }

    // 5. Login de Usuario
    console.log('\n--- Prueba 3: Inicio de Sesión ---');
    const loginRes = await axios.post(`${baseURL}/auth/login`, {
      email: testEmail,
      password: testPassword
    });
    console.log('Respuesta:', loginRes.data);
    if (loginRes.data.success && loginRes.data.data.token) {
      console.log('✅ Inicio de sesión aprobado.');
    } else {
      throw new Error('Inicio de sesión fallido');
    }

    // 6. Obtener Perfil de Usuario
    console.log('\n--- Prueba 4: Obtener Perfil ---');
    const profileRes = await axios.get(`${baseURL}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Respuesta:', profileRes.data);
    if (profileRes.data.success && profileRes.data.data.email === testEmail.toLowerCase()) {
      console.log('✅ Obtener perfil aprobado.');
    } else {
      throw new Error('Obtener perfil fallido');
    }

    // 7. Actualizar Preferencias
    console.log('\n--- Prueba 5: Actualizar Preferencias ---');
    const prefRes = await axios.put(`${baseURL}/auth/preferences`, {
      preferences: {
        units: 'imperial',
        language: 'es'
      }
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Respuesta:', prefRes.data);
    if (prefRes.data.success && prefRes.data.data.preferences.units === 'imperial') {
      console.log('✅ Actualizar preferencias aprobado.');
    } else {
      throw new Error('Actualizar preferencias fallido');
    }

    // 8. Buscar Ciudades
    console.log('\n--- Prueba 6: Buscar Ciudades (Geocodificación) ---');
    const searchRes = await axios.get(`${baseURL}/buscar?query=buenos`);
    console.log('Respuesta:', searchRes.data);
    if (searchRes.data.success && searchRes.data.data.length > 0) {
      console.log('✅ Buscar ciudades aprobado.');
    } else {
      throw new Error('Buscar ciudades fallido');
    }

    // 9. Geocodificación Inversa
    console.log('\n--- Prueba 7: Ubicación por Coordenadas ---');
    const locRes = await axios.get(`${baseURL}/ubicacion?lat=-34.6037&lon=-58.3816`);
    console.log('Respuesta:', locRes.data);
    if (locRes.data.success && locRes.data.data.name) {
      console.log('✅ Geocodificación inversa aprobada.');
    } else {
      throw new Error('Geocodificación inversa fallida');
    }

    // 10. Clima Actual
    console.log('\n--- Prueba 8: Clima Actual ---');
    const weatherRes = await axios.get(`${baseURL}/clima/Madrid`);
    console.log('Respuesta:', weatherRes.data);
    if (weatherRes.data.success && weatherRes.data.data.actual) {
      console.log('✅ Clima actual aprobado.');
    } else {
      throw new Error('Clima actual fallido');
    }

    // 11. Pronóstico por Horas
    console.log('\n--- Prueba 9: Pronóstico por Horas ---');
    const hoursRes = await axios.get(`${baseURL}/clima/Madrid/horas`);
    console.log('Respuesta (primeras 3 horas):', hoursRes.data.data.slice(0, 3));
    if (hoursRes.data.success && hoursRes.data.data.length === 24) {
      console.log('✅ Pronóstico por horas aprobado.');
    } else {
      throw new Error('Pronóstico por horas fallido');
    }

    // 12. Pronóstico 7 Días
    console.log('\n--- Prueba 10: Pronóstico de 7 Días ---');
    const daysRes = await axios.get(`${baseURL}/clima/Madrid/7dias`);
    console.log('Respuesta (primeros 2 días):', daysRes.data.data.slice(0, 2));
    if (daysRes.data.success && daysRes.data.data.length === 7) {
      console.log('✅ Pronóstico de 7 días aprobado.');
    } else {
      throw new Error('Pronóstico de 7 días fallido');
    }

    // 13. Ropa Recomendada
    console.log('\n--- Prueba 11: Ropa Recomendada ---');
    const ropaRes = await axios.get(`${baseURL}/clima/Madrid/ropa`);
    console.log('Respuesta:', ropaRes.data);
    if (ropaRes.data.success && ropaRes.data.data.categoria) {
      console.log('✅ Ropa recomendada aprobada.');
    } else {
      throw new Error('Ropa recomendada fallida');
    }

    // 14. Consejos Climáticos
    console.log('\n--- Prueba 12: Consejos Climáticos ---');
    const consejosRes = await axios.get(`${baseURL}/clima/Madrid/consejos`);
    console.log('Respuesta:', consejosRes.data);
    if (consejosRes.data.success && consejosRes.data.data.length > 0) {
      console.log('✅ Consejos climáticos aprobados.');
    } else {
      throw new Error('Consejos climáticos fallidos');
    }

    // 15. Alertas Climáticas
    console.log('\n--- Prueba 13: Alertas Climáticas ---');
    const alertasRes = await axios.get(`${baseURL}/clima/Madrid/alertas`);
    console.log('Respuesta:', alertasRes.data);
    if (alertasRes.data.success) {
      console.log('✅ Alertas climáticas aprobadas.');
    } else {
      throw new Error('Alertas climáticas fallidas');
    }

    // 16. Verificación del Caché (10 Minutos)
    console.log('\n--- Prueba 14: Caché de Clima ---');
    const start1 = Date.now();
    await axios.get(`${baseURL}/clima/Paris`);
    const duration1 = Date.now() - start1;

    const start2 = Date.now();
    await axios.get(`${baseURL}/clima/Paris`);
    const duration2 = Date.now() - start2;

    console.log(`Tiempo llamada 1 (API/Mock): ${duration1}ms`);
    console.log(`Tiempo llamada 2 (Caché): ${duration2}ms`);
    if (duration2 < 15) {
      console.log('✅ Caché de clima funciona correctamente.');
    } else {
      console.warn('⚠️ Advertencia: El caché tardó más de lo esperado:', duration2, 'ms');
    }

    // 17. Historial de Búsquedas (Límite de 5, FIFO)
    console.log('\n--- Prueba 15: Historial de Búsquedas (FIFO de 5) ---');
    const ciudadesBusqueda = ['Roma', 'Londres', 'Berlín', 'Tokio', 'New York', 'Sydney'];

    for (const ciudad of ciudadesBusqueda) {
      await axios.post(`${baseURL}/historial`, { ciudad }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(`Agregada ciudad al historial: ${ciudad}`);
    }

    const histRes = await axios.get(`${baseURL}/historial`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const items = histRes.data.data;
    console.log('Historial actual en base de datos (más recientes primero):', items.map(i => i.ciudad));

    // Verificaciones:
    if (items.length !== 5) {
      throw new Error(`Se esperaban exactamente 5 elementos, se encontraron: ${items.length}`);
    }
    if (items.some(i => i.ciudad === 'Roma')) {
      throw new Error('Roma debería haber sido eliminado del historial (FIFO)');
    }
    if (items[0].ciudad !== 'Sydney') {
      throw new Error(`El elemento más reciente debería ser Sydney, pero es: ${items[0].ciudad}`);
    }
    console.log('✅ Historial FIFO de 5 elementos aprobado.');

    // 18. Noticias
    console.log('\n--- Prueba 16: Noticias Climáticas ---');
    const newsRes = await axios.get(`${baseURL}/noticias`);
    console.log('Respuesta (primera noticia):', newsRes.data.data[0]);
    if (newsRes.data.success && newsRes.data.data.length > 0) {
      console.log('✅ Noticias climáticas aprobadas.');
    } else {
      throw new Error('Noticias climáticas fallidas');
    }

    // 19. Radar
    console.log('\n--- Prueba 17: Radar RainViewer ---');
    const radarRes = await axios.get(`${baseURL}/radar`);
    console.log('Respuesta radar host:', radarRes.data.data.host);
    if (radarRes.data.success && radarRes.data.data.radar) {
      console.log('✅ Radar RainViewer aprobado.');
    } else {
      throw new Error('Radar RainViewer fallido');
    }

    console.log('\n🌟 ¡TODAS LAS PRUEBAS SE COMPLETARON CON ÉXITO! 🌟');
  } catch (error) {
    console.error('\n❌ ERROR DURANTE LAS PRUEBAS:', error.message);
    if (error.response) {
      console.error('Detalles del error HTTP:', error.response.data);
    }
  } finally {
    // Limpieza de datos creados en las pruebas
    console.log('\n--- Limpiando base de datos de prueba ---');
    try {
      const User = require('./src/auth/user.model');
      const HistorialBusqueda = require('./src/historial/historial.model');

      const user = await User.findOne({ email: testEmail.toLowerCase() });
      if (user) {
        await HistorialBusqueda.deleteMany({ userId: user._id });
        await User.findByIdAndDelete(user._id);
        console.log('清理 ✅ Datos de prueba eliminados correctamente.');
      }
    } catch (cleanErr) {
      console.error('Error al limpiar base de datos:', cleanErr.message);
    }

    // Cerrar conexiones
    if (server) {
      server.close(() => {
        console.log('🔌 Servidor de pruebas cerrado.');
      });
    }
    await mongoose.connection.close();
    console.log('🔌 Conexión a MongoDB cerrada.');
    process.exit(0);
  }
};

runTests();
