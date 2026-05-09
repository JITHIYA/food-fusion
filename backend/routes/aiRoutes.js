// backend/routes/aiRoutes.js
const express = require('express');
const router = express.Router();
const { 
  generateRecipeFromIngredients, 
  suggestSubstitutions,
  answerCookingQuestion 
} = require('../services/geminiService');

// POST - Generate AI recipe from ingredients
router.post('/generate-recipe', async (req, res) => {
  try {
    const { ingredients, preferences } = req.body;
    
    if (!ingredients || ingredients.length === 0) {
      return res.status(400).json({ error: 'Please provide at least one ingredient' });
    }
    
    const recipe = await generateRecipeFromIngredients(ingredients, preferences || {});
    res.json({ success: true, recipe });
  } catch (error) {
    console.error('AI Recipe Generation Error:', error);
    res.status(500).json({ error: 'Failed to generate recipe. Please try again.' });
  }
});

// POST - Suggest ingredient substitutions
router.post('/substitute', async (req, res) => {
  try {
    const { ingredient, recipeContext } = req.body;
    
    if (!ingredient) {
      return res.status(400).json({ error: 'Please specify an ingredient' });
    }
    
    const substitutes = await suggestSubstitutions(ingredient, recipeContext);
    res.json({ success: true, substitutes });
  } catch (error) {
    console.error('Substitution Error:', error);
    res.status(500).json({ error: 'Failed to find substitutions' });
  }
});

// POST - Cooking Q&A
router.post('/ask', async (req, res) => {
  try {
    const { question, recipeTitle, currentStep } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Please ask a question' });
    }
    
    const answer = await answerCookingQuestion(question, recipeTitle, currentStep);
    res.json({ success: true, answer });
  } catch (error) {
    console.error('Q&A Error:', error);
    res.status(500).json({ error: 'Failed to get answer' });
  }
});

module.exports = router;