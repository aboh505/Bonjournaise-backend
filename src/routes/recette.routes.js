const express = require('express');
const router = express.Router();
const {
  creerRecette,
  getRecettes,
  getRecette,
  updateRecette,
  deleteRecette,
  noterRecette,
  rechercheRecettes,
  uploadRecettePhoto,
  toggleFavoris,
  getRecettesFavorites
} = require('../controllers/recette.controller');

const { proteger } = require('../middleware/auth.middleware');

// Inclure les routes de commentaires
const commentaireRouter = require('./commentaire.routes');
router.use('/:recetteId/commentaires', commentaireRouter);

// Routes pour les recettes
router.route('/')
  .get(getRecettes)
  .post(proteger, creerRecette);

router.get('/recherche', rechercheRecettes);
router.get('/favoris', proteger, getRecettesFavorites);

router.route('/:id')
  .get(getRecette)
  .put(proteger, updateRecette)
  .delete(proteger, deleteRecette);

router.put('/:id/noter', proteger, noterRecette);
router.put('/:id/photo', proteger, uploadRecettePhoto);
router.put('/:id/favoris', proteger, toggleFavoris);

module.exports = router;
