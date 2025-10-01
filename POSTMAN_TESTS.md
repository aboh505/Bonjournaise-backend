# Guide de Test des Routes API avec Postman

Ce document explique comment tester toutes les routes de l'API de Partage de Recettes de Cuisine en utilisant Postman.

## Table des matières

1. [Configuration initiale](#configuration-initiale)
2. [Tests d'authentification](#tests-dauthentification)
3. [Tests des recettes](#tests-des-recettes)
4. [Tests des commentaires](#tests-des-commentaires)
5. [Tests des catégories](#tests-des-catégories)
6. [Tests de recherche avancée](#tests-de-recherche-avancée)
7. [Tests des favoris](#tests-des-favoris)

## Configuration initiale

1. Téléchargez et installez [Postman](https://www.postman.com/downloads/)
2. Créez une nouvelle collection nommée "API Recettes de Cuisine"
3. Définissez une variable d'environnement nommée `BASE_URL` avec la valeur `http://localhost:5000`
4. Définissez une variable d'environnement nommée `TOKEN` (qui sera remplie après l'authentification)

## Tests d'authentification

### Inscription d'un utilisateur

- **Méthode**: POST
- **URL**: `{{BASE_URL}}/api/auth/inscription`
- **Body** (raw JSON):
```json
{
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@example.com",
    "password": "password123"
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 201
  - Vérifier que la réponse contient un token
  - Stocker automatiquement le token dans la variable d'environnement `TOKEN`

### Connexion d'un utilisateur

- **Méthode**: POST
- **URL**: `{{BASE_URL}}/api/auth/connexion`
- **Body** (raw JSON):
```json
{
    "email": "jean.dupont@example.com",
    "password": "password123"
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que la réponse contient un token
  - Stocker automatiquement le token dans la variable d'environnement `TOKEN`

### Obtenir le profil utilisateur

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/auth/profil`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que les informations du profil sont correctes

### Mettre à jour le profil utilisateur

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/auth/profil`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (raw JSON):
```json
{
    "nom": "Dupont",
    "prenom": "Jean-Michel"
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que les informations ont été mises à jour

### Mettre à jour le mot de passe

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/auth/password`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (raw JSON):
```json
{
    "currentPassword": "password123",
    "newPassword": "nouveauMotDePasse123"
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 200

## Tests des recettes

### Création d'une recette

- **Méthode**: POST
- **URL**: `{{BASE_URL}}/api/recettes`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (raw JSON):
```json
{
    "titre": "Tarte aux pommes",
    "description": "Une délicieuse tarte aux pommes traditionnelle",
    "ingredients": [
        {
            "nom": "Pommes",
            "quantite": "4",
            "unite": ""
        },
        {
            "nom": "Pâte brisée",
            "quantite": "1",
            "unite": ""
        },
        {
            "nom": "Sucre",
            "quantite": "100",
            "unite": "g"
        }
    ],
    "etapes": [
        "Éplucher et couper les pommes en tranches",
        "Étaler la pâte dans un moule",
        "Disposer les pommes sur la pâte",
        "Saupoudrer de sucre",
        "Cuire 30 minutes à 180°C"
    ],
    "tempsPreparation": 15,
    "tempsCuisson": 30,
    "difficulte": "Facile",
    "typeCuisine": "Française",
    "regimeAlimentaire": ["Végétarien"],
    "calories": 250
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 201
  - Stocker l'ID de la recette créée pour les tests suivants dans une variable `recetteId`

### Obtenir toutes les recettes (avec pagination)

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes?page=1&limit=10`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que la réponse contient un tableau de recettes

### Obtenir une recette spécifique

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que les détails de la recette sont corrects

### Modifier une recette

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (raw JSON):
```json
{
    "titre": "Tarte aux pommes maison",
    "description": "Une délicieuse tarte aux pommes traditionnelle avec une touche de cannelle",
    "ingredients": [
        {
            "nom": "Pommes",
            "quantite": "4",
            "unite": ""
        },
        {
            "nom": "Pâte brisée",
            "quantite": "1",
            "unite": ""
        },
        {
            "nom": "Sucre",
            "quantite": "100",
            "unite": "g"
        },
        {
            "nom": "Cannelle",
            "quantite": "1",
            "unite": "c. à café"
        }
    ],
    "etapes": [
        "Éplucher et couper les pommes en tranches",
        "Étaler la pâte dans un moule",
        "Disposer les pommes sur la pâte",
        "Saupoudrer de sucre et de cannelle",
        "Cuire 30 minutes à 180°C"
    ],
    "tempsPreparation": 15,
    "tempsCuisson": 30,
    "difficulte": "Facile",
    "typeCuisine": "Française",
    "regimeAlimentaire": ["Végétarien"],
    "calories": 250
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que les modifications ont été prises en compte

### Noter une recette

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}/noter`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (raw JSON):
```json
{
    "note": 5
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que la note moyenne a été mise à jour

### Télécharger une photo pour une recette

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}/photo`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (form-data):
  - Clé: `file` (type: File)
  - Valeur: Sélectionnez une image sur votre ordinateur
- **Tests à faire**:
  - Vérifier que le code de statut est 200

### Supprimer une recette

- **Méthode**: DELETE
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Tests à faire**:
  - Vérifier que le code de statut est 200

## Tests des commentaires

### Ajouter un commentaire à une recette

- **Méthode**: POST
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}/commentaires`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (raw JSON):
```json
{
    "contenu": "Cette recette est délicieuse ! J'ai ajouté un peu de vanille."
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 201
  - Stocker l'ID du commentaire créé dans une variable `commentaireId`

### Obtenir tous les commentaires d'une recette

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}/commentaires`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que la réponse contient un tableau de commentaires

### Modifier un commentaire

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/commentaires/{{commentaireId}}`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Body** (raw JSON):
```json
{
    "contenu": "Cette recette est excellente ! J'ai ajouté un peu de vanille et de muscade."
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que le commentaire a été mis à jour

### Supprimer un commentaire

- **Méthode**: DELETE
- **URL**: `{{BASE_URL}}/api/commentaires/{{commentaireId}}`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Tests à faire**:
  - Vérifier que le code de statut est 200

## Tests des catégories

### Obtenir toutes les catégories

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/categories`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que la réponse contient un tableau de catégories

### Filtrer les catégories par type

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/categories?type=Cuisine`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que toutes les catégories retournées sont de type "Cuisine"

### Créer une nouvelle catégorie (admin seulement)

- **Méthode**: POST
- **URL**: `{{BASE_URL}}/api/categories`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}` (doit être un token administrateur)
- **Body** (raw JSON):
```json
{
    "nom": "Espagnole",
    "type": "Cuisine",
    "description": "Cuisine traditionnelle espagnole"
}
```
- **Tests à faire**:
  - Vérifier que le code de statut est 201 si l'utilisateur est admin, ou 403 sinon
  - Si succès, stocker l'ID de la catégorie créée dans une variable `categorieId`

## Tests de recherche avancée

### Rechercher des recettes par texte

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/recherche?q=tarte`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que les résultats contiennent le mot "tarte"

### Rechercher des recettes par ingrédients

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/recherche?ingredients=Pommes,Sucre`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que toutes les recettes retournées contiennent les ingrédients spécifiés

### Rechercher des recettes par temps de préparation maximum

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/recherche?tempsMax=20`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que toutes les recettes retournées ont un temps de préparation ≤ 20 minutes

### Rechercher des recettes par type de cuisine

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/recherche?typeCuisine=Française`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que toutes les recettes retournées sont de cuisine française

### Rechercher des recettes par régime alimentaire

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/recherche?regimeAlimentaire=Végétarien`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que toutes les recettes retournées sont végétariennes

## Tests des favoris

### Ajouter une recette aux favoris

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}/favoris`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que `estFavori` est `true` dans la réponse

### Obtenir toutes les recettes favorites

- **Méthode**: GET
- **URL**: `{{BASE_URL}}/api/recettes/favoris`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que la recette ajoutée précédemment est dans la liste

### Retirer une recette des favoris

- **Méthode**: PUT
- **URL**: `{{BASE_URL}}/api/recettes/{{recetteId}}/favoris`
- **Headers**:
  - Authorization: `Bearer {{TOKEN}}`
- **Tests à faire**:
  - Vérifier que le code de statut est 200
  - Vérifier que `estFavori` est `false` dans la réponse

## Scripts de tests automatisés

Pour chaque requête dans Postman, vous pouvez ajouter un script de test dans l'onglet "Tests" pour automatiser la vérification et la capture des variables. Par exemple :

```javascript
// Test pour l'authentification
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response contains token", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.token).to.exist;
    
    // Stocker le token pour les futures requêtes
    if (jsonData.token) {
        pm.environment.set("TOKEN", jsonData.token);
    }
});

// Test pour la création d'une recette
pm.test("Status code is 201", function () {
    pm.response.to.have.status(201);
});

pm.test("Recipe was created successfully", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data).to.exist;
    
    // Stocker l'ID de la recette pour les futures requêtes
    if (jsonData.data && jsonData.data._id) {
        pm.environment.set("recetteId", jsonData.data._id);
    }
});
```

Ceci vous permettra d'automatiser les tests et de capturer facilement les variables nécessaires pour les requêtes ultérieures.
