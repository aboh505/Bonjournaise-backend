# API de Partage de Recettes de Cuisine

Cette API permet aux utilisateurs de partager leurs recettes de cuisine et d'explorer celles des autres.

## Fonctionnalités principales

- **Authentification** : Inscription, connexion et gestion de profil utilisateur
- **Gestion des recettes** : Création, modification, suppression et affichage des recettes
- **Système de catégorisation** : Les recettes sont classées par cuisine, régime alimentaire et niveau de difficulté
- **Système de notation** : Les utilisateurs peuvent noter les recettes sur une échelle de 1 à 5
- **Commentaires** : Les utilisateurs peuvent laisser des commentaires sur les recettes
- **Recherche avancée** : Filtrage des recettes par ingrédients, temps de préparation ou calories
- **Gestion des favoris** : Les utilisateurs peuvent enregistrer leurs recettes préférées
- **Pagination** : Pagination des résultats de recherche pour faciliter la navigation

## Prérequis

- Node.js v14+
- MongoDB v4+

## Installation

1. Cloner le dépôt
2. Installer les dépendances :
   ```
   npm install
   ```
3. Configurer les variables d'environnement dans un fichier `.env` :
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/recettes_cuisine
   JWT_SECRET=votre_secret_jwt_tres_securise
   JWT_EXPIRE=24h
   ```
4. Créer les dossiers d'upload :
   ```
   mkdir -p uploads/recettes uploads/users
   ```
5. Lancer le serveur en mode développement :
   ```
   npm run dev
   ```

## Endpoints de l'API

### Authentification

- `POST /api/auth/inscription` : Inscription d'un nouvel utilisateur
- `POST /api/auth/connexion` : Connexion d'un utilisateur
- `GET /api/auth/deconnexion` : Déconnexion d'un utilisateur
- `GET /api/auth/profil` : Obtenir le profil de l'utilisateur connecté
- `PUT /api/auth/profil` : Mettre à jour le profil de l'utilisateur connecté
- `PUT /api/auth/password` : Mettre à jour le mot de passe de l'utilisateur connecté

### Recettes

- `GET /api/recettes` : Obtenir toutes les recettes (avec pagination)
- `POST /api/recettes` : Créer une nouvelle recette
- `GET /api/recettes/:id` : Obtenir une recette spécifique
- `PUT /api/recettes/:id` : Mettre à jour une recette
- `DELETE /api/recettes/:id` : Supprimer une recette
- `PUT /api/recettes/:id/noter` : Noter une recette
- `PUT /api/recettes/:id/photo` : Télécharger une photo pour une recette
- `PUT /api/recettes/:id/favoris` : Ajouter/retirer une recette des favoris
- `GET /api/recettes/favoris` : Obtenir les recettes favorites de l'utilisateur connecté
- `GET /api/recettes/recherche` : Recherche avancée de recettes

### Commentaires

- `GET /api/recettes/:recetteId/commentaires` : Obtenir tous les commentaires d'une recette
- `POST /api/recettes/:recetteId/commentaires` : Ajouter un commentaire à une recette
- `GET /api/commentaires/:id` : Obtenir un commentaire spécifique
- `PUT /api/commentaires/:id` : Mettre à jour un commentaire
- `DELETE /api/commentaires/:id` : Supprimer un commentaire

### Catégories

- `GET /api/categories` : Obtenir toutes les catégories
- `POST /api/categories` : Créer une nouvelle catégorie (admin seulement)
- `GET /api/categories/:id` : Obtenir une catégorie spécifique
- `PUT /api/categories/:id` : Mettre à jour une catégorie (admin seulement)
- `DELETE /api/categories/:id` : Supprimer une catégorie (admin seulement)

## Licence

Ce projet est sous licence MIT.
