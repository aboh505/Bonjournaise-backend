const Categorie = require('../models/Categorie');

// @desc    Créer une nouvelle catégorie
// @route   POST /api/categories
// @access  Private/Admin
exports.creerCategorie = async (req, res) => {
  try {
    const categorie = await Categorie.create(req.body);

    res.status(201).json({
      success: true,
      data: categorie
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Obtenir toutes les catégories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    // Filtrer par type si spécifié
    let query = {};
    if (req.query.type) {
      query.type = req.query.type;
    }

    const categories = await Categorie.find(query).sort('nom');

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Obtenir une catégorie par ID
// @route   GET /api/categories/:id
// @access  Public
exports.getCategorie = async (req, res) => {
  try {
    const categorie = await Categorie.findById(req.params.id);

    if (!categorie) {
      return res.status(404).json({
        success: false,
        message: `Aucune catégorie trouvée avec l'ID ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: categorie
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Mettre à jour une catégorie
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategorie = async (req, res) => {
  try {
    let categorie = await Categorie.findById(req.params.id);

    if (!categorie) {
      return res.status(404).json({
        success: false,
        message: `Aucune catégorie trouvée avec l'ID ${req.params.id}`
      });
    }

    categorie = await Categorie.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: categorie
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Supprimer une catégorie
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategorie = async (req, res) => {
  try {
    const categorie = await Categorie.findById(req.params.id);

    if (!categorie) {
      return res.status(404).json({
        success: false,
        message: `Aucune catégorie trouvée avec l'ID ${req.params.id}`
      });
    }

    await categorie.deleteOne();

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
