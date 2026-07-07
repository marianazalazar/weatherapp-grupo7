const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');

// Conectar a la base de datos e iniciar el servidor
const startServer = async () => {
  await connectDB();
  
  app.listen(env.PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${env.PORT} en modo ${env.NODE_ENV}`);
  });
};

startServer();
