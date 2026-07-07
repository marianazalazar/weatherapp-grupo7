const jwt = require('jsonwebtoken');
const env = require('../config/env');

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: { message: 'Acceso denegado: Token no provisto o con formato incorrecto.' }
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded; // Contiene id y email del usuario
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Acceso denegado: Token inválido o expirado.' }
    });
  }
};

module.exports = { requireAuth };
