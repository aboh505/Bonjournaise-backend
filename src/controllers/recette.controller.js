const Recette = require('../models/Recette');
const Utilisateur = require('../models/Utilisateur');
const path = require('path');
const fs = require('fs');

// @desc    Créer une nouvelle recette
// @route   POST /api/recettes
// @access  Private
exports.creerRecette = async (req, res) => {
  try {
    // Ajouter l'ID de l'utilisateur connecté comme auteur
    req.body.auteur = req.utilisateur.id;

    // Créer la recette
    const recette = await Recette.create(req.body);

    res.status(201).json({
      success: true,
      data: recette
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Obtenir toutes les recettes avec pagination
// @route   GET /api/recettes
// @access  Public
exports.getRecettes = async (req, res) => {
  try {
    // Copier req.query
    const reqQuery = { ...req.query };

    // Champs à exclure
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Créer la chaîne de requête
    let queryStr = JSON.stringify(reqQuery);
    
    // Créer les opérateurs ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    
    // Recherche par ingrédients (si présent dans la requête)
    let query = Recette.find(JSON.parse(queryStr));

    // Sélectionner certains champs
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Trier
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-dateCreation');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Recette.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Population de l'auteur et des commentaires
    query = query.populate({
      path: 'auteur',
      select: 'nom prenom photo'
    });

    // Exécuter la requête
    const recettes = await query;

    // Informations de pagination
    const pagination = {};

    if (endIndex < total) {
      pagination.suivant = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.precedent = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      pagination,
      count: recettes.length,
      total,
      data: recettes
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Obtenir une recette par ID
// @route   GET /api/recettes/:id
// @access  Public
exports.getRecette = async (req, res) => {
  try {
    const recette = await Recette.findById(req.params.id)
      .populate({
        path: 'auteur',
        select: 'nom prenom photo'
      })
      .populate({
        path: 'commentaires',
        populate: {
          path: 'utilisateur',
          select: 'nom prenom photo'
        }
      });

    if (!recette) {
      return res.status(404).json({
        success: false,
        message: `Aucune recette trouvée avec l'ID ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: recette
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Mettre à jour une recette
// @route   PUT /api/recettes/:id
// @access  Private
exports.updateRecette = async (req, res) => {
  try {
    let recette = await Recette.findById(req.params.id);

    if (!recette) {
      return res.status(404).json({
        success: false,
        message: `Aucune recette trouvée avec l'ID ${req.params.id}`
      });
    }

    // Vérifier si l'utilisateur est l'auteur ou un admin
    if (
      recette.auteur.toString() !== req.utilisateur.id &&
      req.utilisateur.role !== 'admin'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à modifier cette recette'
      });
    }

    recette = await Recette.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: recette
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Supprimer une recette
// @route   DELETE /api/recettes/:id
// @access  Private
exports.deleteRecette = async (req, res) => {
  try {
    const recette = await Recette.findById(req.params.id);

    if (!recette) {
      return res.status(404).json({
        success: false,
        message: `Aucune recette trouvée avec l'ID ${req.params.id}`
      });
    }

    // Vérifier si l'utilisateur est l'auteur ou un admin
    if (
      recette.auteur.toString() !== req.utilisateur.id &&
      req.utilisateur.role !== 'admin'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à supprimer cette recette'
      });
    }

    await recette.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Ajouter une note à une recette
// @route   POST /api/recettes/:id/noter
// @access  Private
exports.noterRecette = async (req, res) => {
  try {
    const { note } = req.body;
    
    if (!note || note < 1 || note > 5) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir une note entre 1 et 5'
      });
    }
    
    const recette = await Recette.findById(req.params.id);
    
    if (!recette) {
      return res.status(404).json({
        success: false,
        message: `Aucune recette trouvée avec l'ID ${req.params.id}`
      });
    }
    
    // Vérifier si l'utilisateur a déjà noté cette recette
    const noteIndex = recette.notes.findIndex(
      n => n.utilisateur.toString() === req.utilisateur.id
    );
    
    if (noteIndex !== -1) {
      // Mettre à jour la note existante
      recette.notes[noteIndex].valeur = note;
    } else {
      // Ajouter une nouvelle note
      recette.notes.push({
        utilisateur: req.utilisateur.id,
        valeur: note
      });
    }
    
    // Recalculer la note moyenne
    recette.calculerNoteMoyenne();
    
    await recette.save();
    
    res.status(200).json({
      success: true,
      data: {
        noteMoyenne: recette.noteMoyenne,
        nombreAvis: recette.nombreAvis
      }
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Recherche avancée de recettes
// @route   GET /api/recettes/recherche
// @access  Public
exports.rechercheRecettes = async (req, res) => {
  try {
    const { q, ingredients, tempsMax, caloriesMax, typeCuisine, difficulte, regimeAlimentaire } = req.query;
    
    let query = {};
    
    // Recherche textuelle
    if (q) {
      query.$text = { $search: q };
    }
    
    // Filtrage par ingrédients
    if (ingredients) {
      const ingredientsList = ingredients.split(',');
      query['ingredients.nom'] = { $in: ingredientsList };
    }
    
    // Filtrage par temps de préparation
    if (tempsMax) {
      query.tempsPreparation = { $lte: parseInt(tempsMax) };
    }
    
    // Filtrage par calories
    if (caloriesMax) {
      query.calories = { $lte: parseInt(caloriesMax) };
    }
    
    // Filtrage par type de cuisine
    if (typeCuisine) {
      query.typeCuisine = typeCuisine;
    }
    
    // Filtrage par difficulté
    if (difficulte) {
      query.difficulte = difficulte;
    }
    
    // Filtrage par régime alimentaire
    if (regimeAlimentaire) {
      query.regimeAlimentaire = { $in: [regimeAlimentaire] };
    }
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const total = await Recette.countDocuments(query);
    
    const recettes = await Recette.find(query)
      .skip(startIndex)
      .limit(limit)
      .sort({ noteMoyenne: -1, dateCreation: -1 })
      .populate({
        path: 'auteur',
        select: 'nom prenom photo'
      });
    
    // Informations de pagination
    const pagination = {};
    
    if (startIndex + limit < total) {
      pagination.suivant = {
        page: page + 1,
        limit
      };
    }
    
    if (startIndex > 0) {
      pagination.precedent = {
        page: page - 1,
        limit
      };
    }
    
    res.status(200).json({
      success: true,
      pagination,
      count: recettes.length,
      total,
      data: recettes
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Upload d'une photo pour une recette
// @route   PUT /api/recettes/:id/photo
// @access  Private
exports.uploadRecettePhoto = async (req, res) => {
  try {
    const recette = await Recette.findById(req.params.id);

    if (!recette) {
      return res.status(404).json({
        success: false,
        message: `Aucune recette trouvée avec l'ID ${req.params.id}`
      });
    }

    // Vérifier si l'utilisateur est l'auteur ou un admin
    if (
      recette.auteur.toString() !== req.utilisateur.id &&
      req.utilisateur.role !== 'admin'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à modifier cette recette'
      });
    }

    if (!req.files) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez télécharger un fichier'
      });
    }

    const file = req.files.file;

    // Vérifier si le fichier est une image
    if (!file.mimetype.startsWith('image')) {
      return res.status(400).json({
        success: false,
        message: 'Le fichier doit être une image'
      });
    }

    // Vérifier la taille du fichier (max 2MB)
    if (file.size > 2000000) {
      return res.status(400).json({
        success: false,
        message: 'L\'image ne doit pas dépasser 2Mo'
      });
    }

    // Créer un nom de fichier personnalisé
    file.name = `photo_recette_${recette._id}${path.parse(file.name).ext}`;

    // Déplacer le fichier
    file.mv(`${process.env.FILE_UPLOAD_PATH}/recettes/${file.name}`, async err => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          success: false,
          message: 'Problème lors du téléchargement du fichier'
        });
      }

      // Supprimer l'ancienne photo si elle existe et n'est pas l'image par défaut
      if (recette.photo && recette.photo !== 'default-recette.jpg') {
        const previousPhotoPath = `${process.env.FILE_UPLOAD_PATH}/recettes/${recette.photo}`;
        if (fs.existsSync(previousPhotoPath)) {
          fs.unlinkSync(previousPhotoPath);
        }
      }

      await Recette.findByIdAndUpdate(req.params.id, { photo: file.name });

      res.status(200).json({
        success: true,
        data: file.name
      });
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Ajouter/Retirer une recette des favoris
// @route   PUT /api/recettes/:id/favoris
// @access  Private
exports.toggleFavoris = async (req, res) => {
  try {
    const recette = await Recette.findById(req.params.id);
    
    if (!recette) {
      return res.status(404).json({
        success: false,
        message: `Aucune recette trouvée avec l'ID ${req.params.id}`
      });
    }
    
    const utilisateur = await Utilisateur.findById(req.utilisateur.id);
    
    // Vérifier si la recette est déjà dans les favoris
    const index = utilisateur.recettesFavorites.indexOf(req.params.id);
    
    if (index === -1) {
      // Ajouter aux favoris
      utilisateur.recettesFavorites.push(req.params.id);
      await utilisateur.save();
      
      res.status(200).json({
        success: true,
        message: 'Recette ajoutée aux favoris',
        estFavori: true
      });
    } else {
      // Retirer des favoris
      utilisateur.recettesFavorites.splice(index, 1);
      await utilisateur.save();
      
      res.status(200).json({
        success: true,
        message: 'Recette retirée des favoris',
        estFavori: false
      });
    }
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Obtenir les recettes favorites d'un utilisateur
// @route   GET /api/recettes/favoris
// @access  Private
exports.getRecettesFavorites = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findById(req.utilisateur.id);
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const total = utilisateur.recettesFavorites.length;
    
    const recettes = await Recette.find({
      _id: { $in: utilisateur.recettesFavorites }
    })
      .skip(startIndex)
      .limit(limit)
      .sort({ dateCreation: -1 })
      .populate({
        path: 'auteur',
        select: 'nom prenom photo'
      });
    
    // Informations de pagination
    const pagination = {};
    
    if (startIndex + limit < total) {
      pagination.suivant = {
        page: page + 1,
        limit
      };
    }
    
    if (startIndex > 0) {
      pagination.precedent = {
        page: page - 1,
        limit
      };
    }
    
    res.status(200).json({
      success: true,
      pagination,
      count: recettes.length,
      total,
      data: recettes
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};
