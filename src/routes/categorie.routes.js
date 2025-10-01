const express = require('express');
const router = express.Router();
const {
  creerCategorie,
  getCategories,
  getCategorie,
  updateCategorie,
  deleteCategorie
} = require('../controllers/categorie.controller');

const { proteger, autoriserRoles } = require('../middleware/auth.middleware');

// Routes pour les catégories
router.route('/')
  .get(getCategories)
  .post(proteger, autoriserRoles('admin'), creerCategorie);

router.route('/:id')
  .get(getCategorie)
  .put(proteger, autoriserRoles('admin'), updateCategorie)
  .delete(proteger, autoriserRoles('admin'), deleteCategorie);

module.exports = router;
