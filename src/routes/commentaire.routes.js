const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  ajouterCommentaire,
  getCommentaires,
  getCommentaire,
  updateCommentaire,
  deleteCommentaire
} = require('../controllers/commentaire.controller');

const { proteger } = require('../middleware/auth.middleware');

// Routes pour les commentaires d'une recette spécifique
router.route('/')
  .get(getCommentaires)
  .post(proteger, ajouterCommentaire);

// Routes pour un commentaire spécifique
router.route('/:id')
  .get(getCommentaire)
  .put(proteger, updateCommentaire)
  .delete(proteger, deleteCommentaire);

module.exports = router;
