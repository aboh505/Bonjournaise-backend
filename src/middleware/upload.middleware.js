const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Créer le dossier d'upload s'il n'existe pas
const createUploadDir = () => {
  const uploadDir = path.join(process.cwd(), 'uploads');
  const recettesDir = path.join(uploadDir, 'recettes');
  const usersDir = path.join(uploadDir, 'users');
  
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
  }
  
  if (!fs.existsSync(recettesDir)) {
    fs.mkdirSync(recettesDir);
  }
  
  if (!fs.existsSync(usersDir)) {
    fs.mkdirSync(usersDir);
  }
};

// Exécuter au chargement du middleware
createUploadDir();

// Configuration du stockage pour les photos de recettes
const recetteStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads', 'recettes'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `recette-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// Configuration du stockage pour les photos de profil
const userStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads', 'users'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `user-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// Filtre pour n'accepter que les images
const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images sont acceptées !'), false);
  }
};

// Middleware d'upload pour les photos de recettes
exports.uploadRecettePhoto = multer({
  storage: recetteStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max
  }
});

// Middleware d'upload pour les photos de profil
exports.uploadUserPhoto = multer({
  storage: userStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB max
  }
});
