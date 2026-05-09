// backend/routes/recipeRoutes.js
const express = require('express');
const router = express.Router();
const Recipe = require('../models/Recipe');

// GET all recipes
router.get('/', async (req, res) => {
  try {
    const recipes = await Recipe.find().sort({ createdAt: -1 });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single recipe
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new recipe
router.post('/', async (req, res) => {
  try {
    const recipe = new Recipe(req.body);
    const savedRecipe = await recipe.save();
    res.status(201).json(savedRecipe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update recipe
router.put('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    res.json(recipe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE recipe
router.delete('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    res.json({ message: 'Recipe deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Search by ingredients
router.post('/search/ingredients', async (req, res) => {
  try {
    const { ingredients } = req.body;
    
    // Find recipes that contain any of the ingredients
    const recipes = await Recipe.find({
      'ingredients.name': { $in: ingredients.map(i => new RegExp(i, 'i')) }
    });
    
    // Calculate match percentage
    const recipesWithMatch = recipes.map(recipe => {
      const matchingIngredients = recipe.ingredients.filter(ing =>
        ingredients.some(i => ing.name.toLowerCase().includes(i.toLowerCase()))
      );
      const matchPercentage = (matchingIngredients.length / recipe.ingredients.length) * 100;
      return {
        ...recipe.toObject(),
        matchPercentage: Math.round(matchPercentage)
      };
    });
    
    // Sort by highest match percentage
    recipesWithMatch.sort((a, b) => b.matchPercentage - a.matchPercentage);
    
    res.json(recipesWithMatch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;