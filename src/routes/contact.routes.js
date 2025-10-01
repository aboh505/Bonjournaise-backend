const express = require('express');
const router = express.Router();
const {
  sendContactMessage,
  sendContactMessageWithAttachment
} = require('../controllers/contact.controller');

// Route pour envoyer un message de contact simple
router.post('/', sendContactMessage);

// Route pour envoyer un message de contact avec pièce jointe
router.post('/avec-fichier', sendContactMessageWithAttachment);

module.exports = router;
