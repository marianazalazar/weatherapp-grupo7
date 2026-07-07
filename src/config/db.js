const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async () => {
  try {
    // Intentar conectar con un timeout corto de 2 segundos
    const conn = await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`📡 MongoDB Conectado: ${conn.connection.host}`);
    global.dbConnected = true;
    return conn;
  } catch (error) {
    console.warn(`⚠️ Advertencia: No se pudo conectar a MongoDB en ${env.MONGODB_URI}.`);
    console.warn(`🔄 Iniciando en modo de base de datos simulada (en memoria).`);
    global.dbConnected = false;
    return null;
  }
};

module.exports = connectDB;
