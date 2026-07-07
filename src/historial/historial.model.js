const mongoose = require('mongoose');

const historialBusquedaSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ciudad: {
    type: String,
    required: [true, 'El nombre de la ciudad es obligatorio'],
    trim: true
  },
  fecha: {
    type: Date,
    default: Date.now
  }
});

// Índice para búsquedas rápidas por usuario e historial ordenado
historialBusquedaSchema.index({ userId: 1, fecha: -1 });

const HistorialBusqueda = mongoose.model('HistorialBusqueda', historialBusquedaSchema);

module.exports = HistorialBusqueda;
