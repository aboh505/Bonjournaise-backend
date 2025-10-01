const mongoose = require('mongoose');

const CategorieSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Veuillez fournir un nom pour la catégorie'],
    trim: true,
    unique: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  type: {
    type: String,
    required: [true, 'Veuillez spécifier le type de catégorie'],
    enum: ['Cuisine', 'Régime', 'Difficulté'],
    default: 'Cuisine'
  },
  description: {
    type: String,
    maxlength: [200, 'La description ne peut pas dépasser 200 caractères']
  },
  icone: {
    type: String
  },
  dateCreation: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Categorie', CategorieSchema);
