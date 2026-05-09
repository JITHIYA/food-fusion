// backend/server.js - WORKING VERSION
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const { GoogleGenAI } = require('@google/genai');

const app = express();

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({});
console.log('✅ Gemini AI initialized');

mongoose.connect('mongodb://localhost:27017/foodfusion')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

app.get('/api/test', (req, res) => {
  res.json({ message: 'Food Fusion API is working!' });
});

app.use('/api/recipes', require('./routes/recipeRoutes'));

// ========== AI RECIPE GENERATION ==========
app.post('/api/ai/generate-recipe', async (req, res) => {
  const { ingredients, preferences } = req.body;
  
  console.log('\n🔮 Generating recipe for:', ingredients);
  
  if (!ingredients || ingredients.length === 0) {
    return res.status(400).json({ error: 'Please provide ingredients' });
  }
  
  // FORCED JSON response prompt
  const prompt = `Create a recipe using these ingredients: ${ingredients.join(', ')}.

You MUST respond with ONLY valid JSON. No other text. Use this EXACT format:

{
  "title": "Creative Dish Name",
  "description": "A delicious description of the dish",
  "cuisine": "Italian/Indian/Mexican/etc",
  "difficulty": "Easy",
  "prepTime": 15,
  "cookTime": 25,
  "servings": 4,
  "ingredients": [
    {"name": "${ingredients[0] || 'ingredient'}", "quantity": "200g"},
    {"name": "${ingredients[1] || 'ingredient'}", "quantity": "1 cup"}
  ],
  "instructions": [
    "Step 1: Prepare all ingredients",
    "Step 2: Heat oil in a pan",
    "Step 3: Cook until done",
    "Step 4: Serve hot"
  ],
  "tips": ["Add herbs for flavor", "Best served fresh"]
}

Important rules:
- Replace the example values with actual recipe values
- Every ingredient must have a specific quantity
- Use numbers for prepTime, cookTime, servings
- Keep instructions clear and simple
- Respond with ONLY the JSON, nothing else`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { 
        temperature: 0.7,
        maxOutputTokens: 1500
      }
    });
    
    let text = response.text;
    console.log('Raw response length:', text.length);
    
    // Clean the response
    let cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    
    // Find JSON
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    
    if (start === -1 || end === -1) {
      throw new Error('No JSON found');
    }
    
    const recipe = JSON.parse(cleaned.substring(start, end + 1));
    
    // Ensure required fields exist
    recipe.title = recipe.title || `${ingredients[0]} Delight`;
    recipe.description = recipe.description || `A delicious dish made with ${ingredients.join(', ')}`;
    recipe.ingredients = recipe.ingredients || ingredients.map(i => ({ name: i, quantity: "to taste" }));
    recipe.instructions = recipe.instructions || ["Prepare ingredients", "Cook until done", "Serve hot"];
    recipe.prepTime = recipe.prepTime || 10;
    recipe.cookTime = recipe.cookTime || 15;
    recipe.servings = recipe.servings || 2;
    
    console.log('✅ Recipe created:', recipe.title);
    res.json({ success: true, recipe });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    // Send a dynamically generated fallback based on ingredients
    const fallbackRecipe = {
      title: `${ingredients[0].charAt(0).toUpperCase() + ingredients[0].slice(1)} Creation`,
      description: `A delicious dish made with ${ingredients.join(', ')}. Perfect for any meal!`,
      cuisine: "Homestyle",
      difficulty: "Easy",
      prepTime: 15,
      cookTime: 20,
      servings: 2,
      ingredients: ingredients.map(ing => ({ 
        name: ing, 
        quantity: ing === "chicken" ? "200g" : ing === "butter" ? "2 tbsp" : "1 medium"
      })),
      instructions: [
        `Prepare all ingredients: ${ingredients.join(', ')}.`,
        "Heat a pan over medium heat.",
        "Add ingredients and cook for 10-15 minutes until tender.",
        "Season with salt and pepper to taste.",
        "Serve hot and enjoy!"
      ],
      tips: ["Add herbs for extra flavor", "Great with rice or bread"]
    };
    
    res.json({ success: true, recipe: fallbackRecipe });
  }
});

// ========== AI SUBSTITUTION ==========
app.post('/api/ai/substitute', async (req, res) => {
  const { ingredient, recipeContext } = req.body;
  
  const prompt = `Suggest 3 substitutions for "${ingredient}". Return ONLY JSON array: [{"substitute": "name", "ratio": "1:1", "notes": "note"}]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { temperature: 0.7, maxOutputTokens: 512 }
    });
    
    let text = response.text;
    let cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    let start = cleaned.indexOf('[');
    let end = cleaned.lastIndexOf(']');
    
    const substitutes = JSON.parse(cleaned.substring(start, end + 1));
    res.json({ success: true, substitutes });
    
  } catch (error) {
    // Default substitutions
    res.json({ 
      success: true, 
      substitutes: [
        { substitute: "Olive oil", ratio: "1:1", notes: "Works well" },
        { substitute: "Butter", ratio: "1:1", notes: "Adds richness" },
        { substitute: "Coconut oil", ratio: "1:1", notes: "Good alternative" }
      ]
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server on port ${PORT}`);
});