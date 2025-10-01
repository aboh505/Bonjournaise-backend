const jwt = require('jsonwebtoken');
const Utilisateur = require('../models/Utilisateur');

exports.proteger = async (req, res, next) => {
  let token;

  // Vérifier si le token est présent dans les headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Vérifier si le token existe
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Accès non autorisé. Veuillez vous connecter.'
    });
  }

  try {
    // Vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ajouter l'utilisateur à la requête
    req.utilisateur = await Utilisateur.findById(decoded.id);

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Accès non autorisé. Token invalide.'
    });
  }
};

// Middleware pour restreindre l'accès aux administrateurs
exports.autoriserRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.utilisateur.role)) {
      return res.status(403).json({
        success: false,
        message: `Le rôle ${req.utilisateur.role} n'est pas autorisé à accéder à cette ressource`
      });
    }
    next();
  };
};
