// frontend/src/services/api.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ========== RECIPE APIs ==========
export const getRecipes = () => api.get('/recipes');
export const getRecipe = (id) => api.get(`/recipes/${id}`);
export const createRecipe = (recipe) => api.post('/recipes', recipe);
export const updateRecipe = (id, recipe) => api.put(`/recipes/${id}`, recipe);
export const deleteRecipe = (id) => api.delete(`/recipes/${id}`);
export const searchByIngredients = (ingredients) => 
  api.post('/recipes/search/ingredients', { ingredients });

// ========== AI APIs ==========
export const generateAIRecipe = (ingredients, preferences = {}) => 
  api.post('/ai/generate-recipe', { ingredients, preferences });

export const getSubstitutions = (ingredient, recipeContext = null) => 
  api.post('/ai/substitute', { ingredient, recipeContext });

export const askCookingQuestion = (question, recipeTitle, currentStep = null) => 
  api.post('/ai/ask', { question, recipeTitle, currentStep });

export default api;