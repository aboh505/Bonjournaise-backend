const Commentaire = require('../models/Commentaire');
const Recette = require('../models/Recette');

// @desc    Ajouter un commentaire à une recette
// @route   POST /api/recettes/:recetteId/commentaires
// @access  Private
exports.ajouterCommentaire = async (req, res) => {
  try {
    // Ajouter l'ID de la recette et de l'utilisateur au corps de la requête
    req.body.recette = req.params.recetteId;
    req.body.utilisateur = req.utilisateur.id;

    // Vérifier si la recette existe
    const recette = await Recette.findById(req.params.recetteId);
    if (!recette) {
      return res.status(404).json({
        success: false,
        message: `Aucune recette trouvée avec l'ID ${req.params.recetteId}`
      });
    }

    // Créer le commentaire
    const commentaire = await Commentaire.create(req.body);

    // Récupérer le commentaire avec les informations de l'utilisateur
    const commentairePopulate = await Commentaire.findById(commentaire._id).populate({
      path: 'utilisateur',
      select: 'nom prenom photo'
    });

    res.status(201).json({
      success: true,
      data: commentairePopulate
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Obtenir tous les commentaires d'une recette
// @route   GET /api/recettes/:recetteId/commentaires
// @access  Public
exports.getCommentaires = async (req, res) => {
  try {
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const total = await Commentaire.countDocuments({ recette: req.params.recetteId });

    const commentaires = await Commentaire.find({ recette: req.params.recetteId })
      .skip(startIndex)
      .limit(limit)
      .sort({ dateCreation: -1 })
      .populate({
        path: 'utilisateur',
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
      count: commentaires.length,
      total,
      data: commentaires
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Obtenir un commentaire par ID
// @route   GET /api/commentaires/:id
// @access  Public
exports.getCommentaire = async (req, res) => {
  try {
    const commentaire = await Commentaire.findById(req.params.id).populate({
      path: 'utilisateur',
      select: 'nom prenom photo'
    });

    if (!commentaire) {
      return res.status(404).json({
        success: false,
        message: `Aucun commentaire trouvé avec l'ID ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: commentaire
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Mettre à jour un commentaire
// @route   PUT /api/commentaires/:id
// @access  Private
exports.updateCommentaire = async (req, res) => {
  try {
    let commentaire = await Commentaire.findById(req.params.id);

    if (!commentaire) {
      return res.status(404).json({
        success: false,
        message: `Aucun commentaire trouvé avec l'ID ${req.params.id}`
      });
    }

    // Vérifier si l'utilisateur est l'auteur du commentaire ou un admin
    if (
      commentaire.utilisateur.toString() !== req.utilisateur.id &&
      req.utilisateur.role !== 'admin'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à modifier ce commentaire'
      });
    }

    commentaire = await Commentaire.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate({
      path: 'utilisateur',
      select: 'nom prenom photo'
    });

    res.status(200).json({
      success: true,
      data: commentaire
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Supprimer un commentaire
// @route   DELETE /api/commentaires/:id
// @access  Private
exports.deleteCommentaire = async (req, res) => {
  try {
    const commentaire = await Commentaire.findById(req.params.id);

    if (!commentaire) {
      return res.status(404).json({
        success: false,
        message: `Aucun commentaire trouvé avec l'ID ${req.params.id}`
      });
    }

    // Vérifier si l'utilisateur est l'auteur du commentaire ou un admin
    if (
      commentaire.utilisateur.toString() !== req.utilisateur.id &&
      req.utilisateur.role !== 'admin'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Vous n\'êtes pas autorisé à supprimer ce commentaire'
      });
    }

    await commentaire.deleteOne();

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
