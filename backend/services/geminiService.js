// backend/services/geminiService.js
const { GoogleGenAI } = require('@google/genai');

// Initialize Gemini (will work once you have API key)
let ai = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log('✅ Gemini AI initialized');
  } else {
    console.log('⚠️ GEMINI_API_KEY not found. AI features will use mock responses.');
  }
} catch (error) {
  console.log('⚠️ Gemini AI not available:', error.message);
}

// Mock responses for when API key is not available
function getMockRecipe(ingredients, preferences) {
  const cuisine = preferences.cuisine || 'fusion';
  return {
    title: `${cuisine} ${ingredients[0]?.charAt(0).toUpperCase() + ingredients[0]?.slice(1) || 'Delight'} Creation`,
    description: `A delicious ${cuisine} dish made with ${ingredients.join(', ')}. Perfect for a quick and tasty meal!`,
    cuisine: preferences.cuisine || 'Fusion',
    difficulty: 'Medium',
    prepTime: 15,
    cookTime: 25,
    ingredients: ingredients.map(ing => ({ name: ing, quantity: 'as needed' })),
    instructions: [
      'Prepare all ingredients',
      'Heat oil in a pan',
      'Cook ingredients until tender',
      'Season with salt and pepper',
      'Serve hot and enjoy!'
    ],
    tips: ['Adjust spices to taste', 'Garnish with fresh herbs']
  };
}

function getMockSubstitutions(ingredient) {
  return [
    { substitute: "Olive oil", ratio: "1:1", notes: "Similar cooking properties" },
    { substitute: "Butter", ratio: "1:1", notes: "Adds richness" },
    { substitute: "Coconut oil", ratio: "1:1", notes: "Great for high heat" }
  ];
}

/**
 * Generate a new recipe using AI based on available ingredients
 */
async function generateRecipeFromIngredients(ingredientsList, preferences = {}) {
  try {
    // If AI is available, use it
    if (ai && process.env.GEMINI_API_KEY) {
      const prompt = `You are a creative professional chef. Create a delicious recipe using these available ingredients: ${ingredientsList.join(', ')}.

Preferences:
- Dietary: ${preferences.dietary || 'none'}
- Cuisine: ${preferences.cuisine || 'any'}
- Max time: ${preferences.maxTime || 'any'} minutes

Return ONLY valid JSON in this exact format:
{
  "title": "Creative recipe name",
  "description": "Brief appetizing description",
  "cuisine": "Italian/Indian/Asian/etc",
  "difficulty": "Easy/Medium/Hard",
  "prepTime": 10,
  "cookTime": 20,
  "ingredients": [
    {"name": "ingredient name", "quantity": "amount"}
  ],
  "instructions": ["Step 1", "Step 2"],
  "tips": ["Tip 1", "Tip 2"]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { temperature: 0.8, maxOutputTokens: 2048 },
      });

      const text = response.text;
      let cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      return JSON.parse(cleanedText);
    } else {
      // Use mock response for testing
      console.log('Using mock recipe (API key not configured)');
      return getMockRecipe(ingredientsList, preferences);
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    // Return mock response as fallback
    return getMockRecipe(ingredientsList, preferences);
  }
}

/**
 * Suggest ingredient substitutions
 */
async function suggestSubstitutions(missingIngredient, recipeContext = null) {
  try {
    if (ai && process.env.GEMINI_API_KEY) {
      const prompt = `Suggest 3 common ingredient substitutions for "${missingIngredient}".
${recipeContext ? `Context: ${recipeContext} recipe.` : ''}
Return ONLY JSON array: [{"substitute": "name", "ratio": "ratio", "notes": "notes"}]`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { temperature: 0.7, maxOutputTokens: 512 },
      });

      const text = response.text;
      let cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      return JSON.parse(cleanedText);
    } else {
      return getMockSubstitutions(missingIngredient);
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    return getMockSubstitutions(missingIngredient);
  }
}

/**
 * Answer cooking questions
 */
async function answerCookingQuestion(question, recipeTitle, currentStep = null) {
  try {
    if (ai && process.env.GEMINI_API_KEY) {
      const prompt = `You are a cooking assistant. User making "${recipeTitle}" asks: "${question}"
${currentStep ? `Current step: ${currentStep}` : ''}
Provide a clear, helpful answer (2-3 sentences).`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { temperature: 0.6, maxOutputTokens: 512 },
      });
      return response.text;
    } else {
      return `For ${missingIngredient}, you can try using butter or oil as a substitute. The cooking time may vary slightly.`;
    }
  } catch (error) {
    return "Try using a similar ingredient or check online for alternatives.";
  }
}

module.exports = {
  generateRecipeFromIngredients,
  suggestSubstitutions,
  answerCookingQuestion,
};