const express = require('express');
const router = express.Router();
const {
  inscription,
  connexion,
  deconnexion,
  getProfil,
  updateProfil,
  updatePassword,
  updateProfilePhoto
} = require('../controllers/auth.controller');

const { proteger } = require('../middleware/auth.middleware');

// Routes d'authentification
router.post('/inscription', inscription);
router.post('/connexion', connexion);
router.get('/deconnexion', deconnexion);

// Routes protégées
router.get('/profil', proteger, getProfil);
router.put('/profil', proteger, updateProfil);
router.put('/password', proteger, updatePassword);
router.put('/profil/photo', proteger, updateProfilePhoto);

module.exports = router;
