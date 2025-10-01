const express = require('express');
const router = express.Router();
const { proteger, autoriserRoles } = require('../middleware/auth.middleware');

// Routes pour les utilisateurs
// Note: Ces fonctions devront être implémentées dans un contrôleur utilisateur
// Pour l'instant, nous utilisons des placeholders

// @route GET /api/utilisateurs
// @desc Obtenir tous les utilisateurs (admin seulement)
router.get('/', proteger, autoriserRoles('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Liste des utilisateurs - À implémenter"
  });
});

// @route GET /api/utilisateurs/:id
// @desc Obtenir un utilisateur par ID (admin seulement)
router.get('/:id', proteger, autoriserRoles('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Détails de l'utilisateur ${req.params.id} - À implémenter`
  });
});

// @route PUT /api/utilisateurs/:id
// @desc Mettre à jour un utilisateur (admin seulement)
router.put('/:id', proteger, autoriserRoles('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Mise à jour de l'utilisateur ${req.params.id} - À implémenter`
  });
});

// @route DELETE /api/utilisateurs/:id
// @desc Supprimer un utilisateur (admin seulement)
router.delete('/:id', proteger, autoriserRoles('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Suppression de l'utilisateur ${req.params.id} - À implémenter`
  });
});

module.exports = router;
