const authService = require('./auth.service');

class AuthController {
  /**
   * Registrar nuevo usuario
   */
  async register(req, res, next) {
    try {
      const { email, password, preferences } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: { message: 'El correo electrónico y la contraseña son requeridos' }
        });
      }

      const result = await authService.register({ email, password, preferences });
      return res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Iniciar sesión
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: { message: 'El correo electrónico y la contraseña son requeridos' }
        });
      }

      const result = await authService.login({ email, password });
      return res.json({
        success: true,
        data: result
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Obtener perfil del usuario autenticado
   */
  async getProfile(req, res, next) {
    try {
      const user = await authService.getProfile(req.user.id);
      return res.json({
        success: true,
        data: user
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Actualizar preferencias del usuario autenticado
   */
  async updatePreferences(req, res, next) {
    try {
      const { preferences } = req.body;
      if (!preferences) {
        return res.status(400).json({
          success: false,
          error: { message: 'Las preferencias son requeridas' }
        });
      }

      const user = await authService.updatePreferences(req.user.id, preferences);
      return res.json({
        success: true,
        data: user
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = new AuthController();
