/**
 * Fonctions utilitaires pour la validation des données entrantes
 */

/**
 * Valide un email
 * @param {string} email - L'email à valider
 * @returns {boolean} True si l'email est valide, sinon false
 */
exports.isValidEmail = (email) => {
  const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return re.test(email);
};

/**
 * Valide une note (entre 1 et 5)
 * @param {number} note - La note à valider
 * @returns {boolean} True si la note est valide, sinon false
 */
exports.isValidRating = (note) => {
  return note >= 1 && note <= 5;
};

/**
 * Valide le mot de passe (au moins 6 caractères)
 * @param {string} password - Le mot de passe à valider
 * @returns {boolean} True si le mot de passe est valide, sinon false
 */
exports.isValidPassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Valide un objet recette
 * @param {Object} recette - La recette à valider
 * @returns {Object} Un objet contenant isValid (boolean) et errors (array)
 */
exports.validateRecette = (recette) => {
  const errors = [];

  if (!recette.titre || recette.titre.trim() === '') {
    errors.push('Le titre est obligatoire');
  }

  if (!recette.description || recette.description.trim() === '') {
    errors.push('La description est obligatoire');
  }

  if (!recette.ingredients || !Array.isArray(recette.ingredients) || recette.ingredients.length === 0) {
    errors.push('Au moins un ingrédient est obligatoire');
  } else {
    const hasInvalidIngredient = recette.ingredients.some(
      ing => !ing.nom || ing.nom.trim() === '' || !ing.quantite || ing.quantite.trim() === ''
    );
    if (hasInvalidIngredient) {
      errors.push('Tous les ingrédients doivent avoir un nom et une quantité');
    }
  }

  if (!recette.etapes || !Array.isArray(recette.etapes) || recette.etapes.length === 0) {
    errors.push('Au moins une étape est obligatoire');
  } else {
    const hasInvalidStep = recette.etapes.some(step => !step || step.trim() === '');
    if (hasInvalidStep) {
      errors.push('Les étapes ne peuvent pas être vides');
    }
  }

  if (recette.tempsPreparation === undefined || recette.tempsPreparation <= 0) {
    errors.push('Le temps de préparation doit être un nombre positif');
  }

  if (!recette.difficulte || !['Facile', 'Moyen', 'Difficile'].includes(recette.difficulte)) {
    errors.push('La difficulté doit être Facile, Moyen ou Difficile');
  }

  if (!recette.typeCuisine || recette.typeCuisine.trim() === '') {
    errors.push('Le type de cuisine est obligatoire');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};
