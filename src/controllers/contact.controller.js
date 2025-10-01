const nodemailer = require('nodemailer');

// Configuration du transporteur d'email
let transporter;

// Vérification de l'environnement pour utiliser le bon transporteur
if (process.env.NODE_ENV === 'production') {
  // Transporteur réel pour la production
  transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER || 'votre_email@gmail.com',
      pass: process.env.EMAIL_PASSWORD || 'votre_mot_de_passe'
    }
  });
} else {
  // Transporteur de test pour le développement
  transporter = {
    sendMail: (mailOptions) => {
      return new Promise((resolve) => {
        console.log('Email envoyé avec succès (simulation)');
        console.log('Détails du message:');
        console.log('De:', mailOptions.from);
        console.log('À:', mailOptions.to);
        console.log('Sujet:', mailOptions.subject);
        console.log('Pièces jointes:', mailOptions.attachments ? 'Oui' : 'Non');
        resolve({ messageId: 'simulation-id-' + Date.now() });
      });
    }
  };
  console.log('Utilisation du transporteur de simulation pour les emails');
}

// @desc    Envoyer un message de contact
// @route   POST /api/contact
// @access  Public
exports.sendContactMessage = async (req, res) => {
  try {
    const { nom, email, sujet, message } = req.body;
    
    // Validation
    if (!nom || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un nom, un email et un message'
      });
    }
    
    // Validation basique de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un email valide'
      });
    }
    
    // Configuration du mail
    const mailOptions = {
      from: `"${nom}" <${email}>`,
      to: process.env.EMAIL_RECIPIENT || 'destination@example.com', // À remplacer par l'email de destination
      subject: `Message de contact: ${sujet || 'Sans sujet'}`,
      html: `
        <h3>Nouveau message de contact</h3>
        <p><strong>Nom:</strong> ${nom}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Sujet:</strong> ${sujet || 'Sans sujet'}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `
    };
    
    // Envoi de l'email
    await transporter.sendMail(mailOptions);
    
    res.status(200).json({
      success: true,
      message: 'Votre message a été envoyé avec succès'
    });
  } catch (err) {
    console.error('Erreur lors de l\'envoi du message:', err);
    res.status(500).json({
      success: false,
      message: 'Une erreur est survenue lors de l\'envoi du message'
    });
  }
};

// @desc    Envoyer un message de contact avec pièce jointe
// @route   POST /api/contact/avec-fichier
// @access  Public
exports.sendContactMessageWithAttachment = async (req, res) => {
  try {
    const { nom, email, sujet, message } = req.body;
    
    // Validation
    if (!nom || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un nom, un email et un message'
      });
    }
    
    // Vérifier si un fichier a été uploadé
    if (!req.files || !req.files.pieceJointe) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir une pièce jointe'
      });
    }
    
    const file = req.files.pieceJointe;
    
    // Configuration du mail avec pièce jointe
    const mailOptions = {
      from: `"${nom}" <${email}>`,
      to: process.env.EMAIL_RECIPIENT || 'destination@example.com', // À remplacer par l'email de destination
      subject: `Message de contact avec pièce jointe: ${sujet || 'Sans sujet'}`,
      html: `
        <h3>Nouveau message de contact</h3>
        <p><strong>Nom:</strong> ${nom}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Sujet:</strong> ${sujet || 'Sans sujet'}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
      attachments: [
        {
          filename: file.name,
          content: file.data
        }
      ]
    };
    
    // Envoi de l'email avec pièce jointe
    await transporter.sendMail(mailOptions);
    
    res.status(200).json({
      success: true,
      message: 'Votre message avec pièce jointe a été envoyé avec succès'
    });
  } catch (err) {
    console.error('Erreur lors de l\'envoi du message avec pièce jointe:', err);
    res.status(500).json({
      success: false,
      message: 'Une erreur est survenue lors de l\'envoi du message avec pièce jointe'
    });
  }
};
