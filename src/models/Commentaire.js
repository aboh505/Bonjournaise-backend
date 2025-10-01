const mongoose = require('mongoose');

const CommentaireSchema = new mongoose.Schema({
  contenu: {
    type: String,
    required: [true, 'Le contenu du commentaire ne peut pas être vide'],
    trim: true,
    maxlength: [500, 'Le commentaire ne peut pas dépasser 500 caractères']
  },
  recette: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recette',
    required: true
  },
  utilisateur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Utilisateur',
    required: true
  },
  dateCreation: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Assurer qu'un utilisateur ne peut faire qu'un seul commentaire par recette
CommentaireSchema.index({ recette: 1, utilisateur: 1 }, { unique: false });

module.exports = mongoose.model('Commentaire', CommentaireSchema);
