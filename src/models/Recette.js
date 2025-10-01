const mongoose = require('mongoose');

const RecetteSchema = new mongoose.Schema({
  titre: {
    type: String,
    required: [true, 'Veuillez fournir un titre'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    required: [true, 'Veuillez fournir une description'],
    maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères']
  },
  ingredients: [{
    nom: {
      type: String,
      required: true
    },
    quantite: {
      type: String,
      required: true
    },
    unite: String
  }],
  etapes: [{
    type: String,
    required: true
  }],
  tempsPreparation: {
    type: Number,
    required: [true, 'Veuillez spécifier le temps de préparation']
  },
  tempsCuisson: {
    type: Number
  },
  difficulte: {
    type: String,
    required: [true, 'Veuillez spécifier la difficulté'],
    enum: ['Facile', 'Moyen', 'Difficile']
  },
  typeCuisine: {
    type: String,
    required: [true, 'Veuillez spécifier le type de cuisine']
  },
  regimeAlimentaire: [{
    type: String,
    enum: ['Végétarien', 'Végétalien', 'Sans gluten', 'Sans lactose', 'Casher', 'Halal', 'Aucun']
  }],
  calories: {
    type: Number
  },
  photo: {
    type: String,
    default: 'default-recette.jpg'
  },
  auteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Utilisateur',
    required: true
  },
  notes: [{
    utilisateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Utilisateur'
    },
    valeur: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    }
  }],
  noteMoyenne: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  nombreAvis: {
    type: Number,
    default: 0
  },
  dateCreation: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Middleware pour recalculer la note moyenne après l'ajout d'une note
RecetteSchema.methods.calculerNoteMoyenne = function() {
  if (this.notes.length === 0) {
    this.noteMoyenne = 0;
    this.nombreAvis = 0;
    return;
  }
  
  const sommeNotes = this.notes.reduce((acc, item) => acc + item.valeur, 0);
  this.noteMoyenne = Math.round((sommeNotes / this.notes.length) * 10) / 10;
  this.nombreAvis = this.notes.length;
};

// Virtual pour les commentaires associés à cette recette
RecetteSchema.virtual('commentaires', {
  ref: 'Commentaire',
  localField: '_id',
  foreignField: 'recette',
  justOne: false
});

// Index pour la recherche
RecetteSchema.index({ 
  titre: 'text', 
  description: 'text',
  typeCuisine: 'text'
});

module.exports = mongoose.model('Recette', RecetteSchema);
