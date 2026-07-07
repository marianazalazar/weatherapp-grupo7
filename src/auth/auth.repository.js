const User = require('./user.model');
const bcrypt = require('bcryptjs');

// Almacén de usuarios en memoria (fallback)
const memoryUsers = [];

class AuthRepository {
  /**
   * Buscar un usuario por su email
   * @param {string} email 
   * @returns {Promise<object|null>}
   */
  async findByEmail(email) {
    if (!global.dbConnected) {
      const user = memoryUsers.find(u => u.email === email.toLowerCase().trim());
      return user ? { ...user } : null;
    }
    return User.findOne({ email });
  }

  /**
   * Buscar un usuario por ID sin retornar su contraseña
   * @param {string} id 
   * @returns {Promise<object|null>}
   */
  async findById(id) {
    if (!global.dbConnected) {
      const user = memoryUsers.find(u => u._id === id);
      if (!user) return null;
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return User.findById(id).select('-password');
  }

  /**
   * Crear un nuevo usuario
   * @param {object} userData 
   * @returns {Promise<object>}
   */
  async create(userData) {
    if (!global.dbConnected) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const newUser = {
        _id: `mem_usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        email: userData.email.toLowerCase().trim(),
        password: hashedPassword,
        preferences: userData.preferences || { units: 'metric', language: 'es' },
        createdAt: new Date(),
        
        // Simular el método comparePassword de Mongoose en memoria
        async comparePassword(candidatePassword) {
          return bcrypt.compare(candidatePassword, this.password);
        }
      };

      memoryUsers.push(newUser);
      return newUser;
    }
    return User.create(userData);
  }

  /**
   * Actualizar preferencias del usuario
   * @param {string} id 
   * @param {object} preferences 
   * @returns {Promise<object|null>}
   */
  async updatePreferences(id, preferences) {
    if (!global.dbConnected) {
      const userIndex = memoryUsers.findIndex(u => u._id === id);
      if (userIndex === -1) return null;

      memoryUsers[userIndex].preferences = {
        ...memoryUsers[userIndex].preferences,
        ...preferences
      };

      const { password, ...userWithoutPassword } = memoryUsers[userIndex];
      return userWithoutPassword;
    }
    return User.findByIdAndUpdate(
      id,
      { $set: { preferences } },
      { new: true, runValidators: true }
    ).select('-password');
  }
}

module.exports = new AuthRepository();
