const Utilisateur = require('../models/Utilisateur');

// @desc    Inscription d'un nouvel utilisateur
// @route   POST /api/auth/inscription
// @access  Public
exports.inscription = async (req, res) => {
  try {
    const { nom, prenom, email, password } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const utilisateurExistant = await Utilisateur.findOne({ email });
    if (utilisateurExistant) {
      return res.status(400).json({
        success: false,
        message: 'Un utilisateur avec cet email existe déjà'
      });
    }

    // Créer un nouvel utilisateur
    const utilisateur = await Utilisateur.create({
      nom,
      prenom,
      email,
      password
    });

    // Générer un token
    sendTokenResponse(utilisateur, 201, res);
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Connexion d'un utilisateur
// @route   POST /api/auth/connexion
// @access  Public
exports.connexion = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Valider email et mot de passe
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez fournir un email et un mot de passe'
      });
    }

    // Vérifier si l'utilisateur existe
    const utilisateur = await Utilisateur.findOne({ email }).select('+password');
    if (!utilisateur) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides'
      });
    }

    // Vérifier si le mot de passe correspond
    const isMatch = await utilisateur.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides'
      });
    }

    // Générer un token
    sendTokenResponse(utilisateur, 200, res);
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Déconnexion d'un utilisateur
// @route   GET /api/auth/deconnexion
// @access  Private
exports.deconnexion = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Déconnexion réussie'
  });
};

// @desc    Obtenir le profil de l'utilisateur connecté
// @route   GET /api/auth/profil
// @access  Private
exports.getProfil = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findById(req.utilisateur.id);

    res.status(200).json({
      success: true,
      data: utilisateur
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Mettre à jour les informations du profil
// @route   PUT /api/auth/profil
// @access  Private
exports.updateProfil = async (req, res) => {
  try {
    const { nom, prenom, email } = req.body;

    const updateFields = {
      nom,
      prenom,
      email
    };

    const utilisateur = await Utilisateur.findByIdAndUpdate(
      req.utilisateur.id,
      updateFields,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      data: utilisateur,
      message: 'Profil mis à jour avec succès'
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Mettre à jour le mot de passe
// @route   PUT /api/auth/password
// @access  Private
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const utilisateur = await Utilisateur.findById(req.utilisateur.id).select('+password');

    // Vérifier si le mot de passe actuel est correct
    if (!(await utilisateur.matchPassword(currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Mot de passe actuel incorrect'
      });
    }

    utilisateur.password = newPassword;
    await utilisateur.save();

    sendTokenResponse(utilisateur, 200, res);
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Mettre à jour la photo de profil de l'utilisateur
// @route   PUT /api/auth/profil/photo
// @access  Private
exports.updateProfilePhoto = async (req, res) => {
  try {
    // Vérifier si un fichier a été uploadé
    if (!req.files || !req.files.file) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez télécharger une image'
      });
    }

    const file = req.files.file;

    // Vérifier que c'est bien une image
    if (!file.mimetype.startsWith('image')) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez télécharger une image valide'
      });
    }

    // Vérifier la taille du fichier (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'L\'image ne doit pas dépasser 2Mo'
      });
    }

    // Créer un nom de fichier personnalisé
    const fileName = `user-${req.utilisateur.id}-${Date.now()}${file.name.match(/\.[^\.]+$/)[0]}`;

    // Chemin où enregistrer le fichier
    const uploadPath = `${process.env.FILE_UPLOAD_PATH}/utilisateurs/${fileName}`;

    // Créer le dossier s'il n'existe pas
    const fs = require('fs');
    const path = require('path');
    const uploadDir = path.dirname(uploadPath);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Déplacer le fichier
    file.mv(uploadPath, async (err) => {
      if (err) {
        console.error('Erreur lors du déplacement du fichier:', err);
        return res.status(500).json({
          success: false,
          message: 'Erreur lors du téléchargement de la photo'
        });
      }

      try {
        // Supprimer l'ancienne photo si elle existe
        const utilisateur = await Utilisateur.findById(req.utilisateur.id);
        if (utilisateur.photo) {
          const oldPhotoPath = `${process.env.FILE_UPLOAD_PATH}/utilisateurs/${utilisateur.photo}`;
          if (fs.existsSync(oldPhotoPath)) {
            fs.unlinkSync(oldPhotoPath);
          }
        }

        // Mettre à jour l'utilisateur avec le nouveau nom de fichier
        const updatedUser = await Utilisateur.findByIdAndUpdate(
          req.utilisateur.id,
          { photo: fileName },
          { new: true }
        );

        res.status(200).json({
          success: true,
          data: updatedUser,
          message: 'Photo de profil mise à jour avec succès'
        });
      } catch (updateError) {
        console.error('Erreur lors de la mise à jour de la photo dans la base de données:', updateError);
        return res.status(500).json({
          success: false,
          message: 'Erreur lors de la mise à jour de la photo dans la base de données'
        });
      }
    });
  } catch (err) {
    console.error('Erreur générale:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Une erreur est survenue lors de la mise à jour de la photo de profil'
    });
  }
};

// Fonction pour générer un token et l'envoyer dans la réponse
const sendTokenResponse = (utilisateur, statusCode, res) => {
  // Créer un token
  const token = utilisateur.getSignedJwtToken();

  // Options du cookie
  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  // Utiliser HTTPS en production
  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res.status(statusCode).json({
    success: true,
    token,
    data: {
      id: utilisateur._id,
      nom: utilisateur.nom,
      prenom: utilisateur.prenom,
      email: utilisateur.email,
      role: utilisateur.role,
      photo: utilisateur.photo
    }
  });
};
