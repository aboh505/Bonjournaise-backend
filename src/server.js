const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error.middleware');
const path = require('path');
const fs = require('fs');

// Charger les variables d'environnement
dotenv.config();

// Créer les dossiers d'upload s'ils n'existent pas
const uploadDir = path.join(__dirname, '../uploads');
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

// Définir le chemin d'upload dans les variables d'environnement
process.env.FILE_UPLOAD_PATH = uploadDir;

// Connexion à la base de données
connectDB();

const app = express();

// Middleware pour parser le JSON
app.use(express.json());

// Middleware pour parser les données de formulaire
app.use(express.urlencoded({ extended: true }));

// Activer CORS avec une configuration étendue pour les ressources statiques
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Ajouter des headers spécifiques pour les ressources statiques
app.use((req, res, next) => {
  // Pour les requêtes vers le dossier uploads
  if (req.path.startsWith('/uploads')) {
    res.header('Cross-Origin-Resource-Policy', 'cross-origin');
    res.header('Access-Control-Allow-Origin', '*');
  }
  next();
});

// Middleware pour le téléchargement de fichiers
app.use(fileUpload({
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  abortOnLimit: true,
  createParentPath: true
}));

// Dossier pour les fichiers statiques (images de recettes)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Documentation API avec Swagger
const swagger = require('./config/swagger');
app.use('/api-docs', swagger.serve, swagger.setup);

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/utilisateurs', require('./routes/utilisateur.routes'));
app.use('/api/recettes', require('./routes/recette.routes'));
app.use('/api/categories', require('./routes/categorie.routes'));
app.use('/api/commentaires', require('./routes/commentaire.routes'));
app.use('/api/contact', require('./routes/contact.routes'));

// Route de base
app.get('/', (req, res) => {
  res.json({ 
    message: 'Bienvenue sur l\'API de Partage de Recettes de Cuisine',
    version: '1.0.0',
    documentation: `${req.protocol}://${req.get('host')}/api-docs`
  });
});

// Gestion des routes inexistantes - doit être la dernière route
app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

// Middleware de gestion des erreurs
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  console.log(`Erreur: ${err.message}`);
  console.log('Fermeture du serveur suite à une erreur non gérée');
  process.exit(1);
});
