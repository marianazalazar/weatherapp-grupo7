const mongoose = require('mongoose');

const favoritoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  url: {
    type: String,
    required: [true, 'La URL de la noticia es obligatoria'],
    trim: true
  },
  titulo: {
    type: String,
    required: [true, 'El título de la noticia es obligatorio'],
    trim: true
  },
  imagen: {
    type: String,
    trim: true,
    default: ''
  },
  fuente: {
    type: String,
    trim: true,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

favoritoSchema.index({ userId: 1, url: 1 }, { unique: true });

const Favorito = mongoose.model('Favorito', favoritoSchema);

module.exports = Favorito;
