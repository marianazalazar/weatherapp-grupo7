const jwt = require('jsonwebtoken');
const authRepository = require('./auth.repository');
const env = require('../config/env');

class AuthService {
  /**
   * Generar un token JWT para el usuario
   * @param {object} user 
   * @returns {string}
   */
  generateToken(user) {
    return jwt.sign(
      { id: user._id, email: user.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );
  }

  /**
   * Registrar un nuevo usuario
   * @param {object} param0 
   * @returns {Promise<object>}
   */
  async register({ email, password, preferences }) {
    const existingUser = await authRepository.findByEmail(email);
    if (existingUser) {
      const error = new Error('El correo electrónico ya está registrado');
      error.statusCode = 400;
      throw error;
    }

    const newUser = await authRepository.create({ email, password, preferences });
    const token = this.generateToken(newUser);

    return {
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        preferences: newUser.preferences
      }
    };
  }

  /**
   * Iniciar sesión
   * @param {object} param0 
   * @returns {Promise<object>}
   */
  async login({ email, password }) {
    const user = await authRepository.findByEmail(email);
    if (!user) {
      const error = new Error('Credenciales inválidas (email o contraseña incorrectos)');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const error = new Error('Credenciales inválidas (email o contraseña incorrectos)');
      error.statusCode = 401;
      throw error;
    }

    const token = this.generateToken(user);

    return {
      token,
      user: {
        id: user._id,
        email: user.email,
        preferences: user.preferences
      }
    };
  }

  /**
   * Obtener perfil del usuario por ID
   * @param {string} userId 
   * @returns {Promise<object>}
   */
  async getProfile(userId) {
    const user = await authRepository.findById(userId);
    if (!user) {
      const error = new Error('Usuario no encontrado');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  /**
   * Actualizar preferencias
   * @param {string} userId 
   * @param {object} preferences 
   * @returns {Promise<object>}
   */
  async updatePreferences(userId, preferences) {
    const user = await authRepository.updatePreferences(userId, preferences);
    if (!user) {
      const error = new Error('Usuario no encontrado');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }
}

module.exports = new AuthService();
