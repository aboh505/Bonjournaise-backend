const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Charger les modèles
const Utilisateur = require('../models/Utilisateur');
const Recette = require('../models/Recette');
const Categorie = require('../models/Categorie');
const Commentaire = require('../models/Commentaire');

// Charger les variables d'environnement
dotenv.config();

// Connexion à la base de données
mongoose.connect(process.env.MONGODB_URI);

// Lire les données JSON
const utilisateurs = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'utilisateurs.json'), 'utf-8')
);

const recettes = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'recettes.json'), 'utf-8')
);

const categories = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'categories.json'), 'utf-8')
);

// Importer les données
const importData = async () => {
  try {
    await Utilisateur.deleteMany();
    await Recette.deleteMany();
    await Categorie.deleteMany();
    await Commentaire.deleteMany();

    const utilisateursCreated = await Utilisateur.create(utilisateurs);

    // Ajouter les IDs des utilisateurs aux recettes
    const recettesWithAuthor = recettes.map((recette, index) => {
      return {
        ...recette,
        auteur: utilisateursCreated[index % utilisateursCreated.length]._id
      };
    });

    await Recette.create(recettesWithAuthor);
    await Categorie.create(categories);

    console.log('Données importées avec succès...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Supprimer les données
const deleteData = async () => {
  try {
    await Utilisateur.deleteMany();
    await Recette.deleteMany();
    await Categorie.deleteMany();
    await Commentaire.deleteMany();

    console.log('Données supprimées avec succès...');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Vérifier l'argument en ligne de commande
if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
} else {
  console.log('Veuillez spécifier une action : -i (import) ou -d (delete)');
  process.exit();
}
