// backend/seed.js
const mongoose = require('mongoose');
const Recipe = require('./models/Recipe');

const sampleRecipes = [
  {
    title: "🍝 Spaghetti Carbonara",
    description: "Classic Italian pasta with creamy egg sauce and crispy bacon. Ready in 25 minutes!",
    ingredients: [
      { name: "spaghetti", quantity: "200g" },
      { name: "eggs", quantity: "2 large" },
      { name: "bacon or pancetta", quantity: "100g" },
      { name: "parmesan cheese", quantity: "50g grated" },
      { name: "black pepper", quantity: "to taste" },
      { name: "salt", quantity: "to taste" }
    ],
    instructions: [
      { step: 1, description: "Bring a large pot of salted water to boil" },
      { step: 2, description: "Cook spaghetti according to package instructions" },
      { step: 3, description: "While pasta cooks, fry bacon until crispy" },
      { step: 4, description: "In a bowl, whisk eggs and grated parmesan" },
      { step: 5, description: "Drain pasta, reserving 1/2 cup pasta water" },
      { step: 6, description: "Mix hot pasta with bacon, then add egg mixture" },
      { step: 7, description: "Stir quickly to create creamy sauce" },
      { step: 8, description: "Season with black pepper and serve immediately" }
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    imageUrl: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400",
    cuisine: "Italian",
    difficulty: "Medium"
  },
  {
    title: "🍛 Chicken Curry",
    description: "Flavorful Indian chicken curry with aromatic spices and creamy coconut milk",
    ingredients: [
      { name: "chicken breast", quantity: "500g cubed" },
      { name: "onion", quantity: "2 finely chopped" },
      { name: "tomato", quantity: "3 pureed" },
      { name: "ginger garlic paste", quantity: "2 tbsp" },
      { name: "curry powder", quantity: "2 tbsp" },
      { name: "coconut milk", quantity: "1 cup" },
      { name: "oil", quantity: "2 tbsp" },
      { name: "salt", quantity: "to taste" }
    ],
    instructions: [
      { step: 1, description: "Heat oil in a pan and sauté onions until golden" },
      { step: 2, description: "Add ginger garlic paste and cook for 1 minute" },
      { step: 3, description: "Add curry powder and cook for 30 seconds" },
      { step: 4, description: "Add chicken and cook until browned" },
      { step: 5, description: "Add tomato puree and cook for 5 minutes" },
      { step: 6, description: "Add coconut milk and simmer for 15 minutes" },
      { step: 7, description: "Season with salt and serve with rice" }
    ],
    prepTime: 15,
    cookTime: 30,
    servings: 4,
    imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
    cuisine: "Indian",
    difficulty: "Medium"
  },
  {
    title: "🥗 Fresh Garden Salad",
    description: "Light, healthy, and refreshing salad with homemade lemon dressing",
    ingredients: [
      { name: "lettuce", quantity: "1 head chopped" },
      { name: "cherry tomatoes", quantity: "1 cup halved" },
      { name: "cucumber", quantity: "1 sliced" },
      { name: "red onion", quantity: "1/4 thinly sliced" },
      { name: "olive oil", quantity: "3 tbsp" },
      { name: "lemon juice", quantity: "2 tbsp" },
      { name: "salt", quantity: "to taste" },
      { name: "black pepper", quantity: "to taste" }
    ],
    instructions: [
      { step: 1, description: "Wash and dry all vegetables" },
      { step: 2, description: "Combine lettuce, tomatoes, cucumber, and onion in a large bowl" },
      { step: 3, description: "In a small bowl, whisk olive oil, lemon juice, salt, and pepper" },
      { step: 4, description: "Pour dressing over salad and toss gently" },
      { step: 5, description: "Serve immediately" }
    ],
    prepTime: 10,
    cookTime: 0,
    servings: 4,
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
    cuisine: "International",
    difficulty: "Easy"
  },
  {
    title: "🥞 Banana Pancakes",
    description: "Fluffy and delicious banana pancakes perfect for breakfast",
    ingredients: [
      { name: "bananas", quantity: "2 mashed" },
      { name: "flour", quantity: "1 cup" },
      { name: "milk", quantity: "3/4 cup" },
      { name: "egg", quantity: "1" },
      { name: "baking powder", quantity: "1 tbsp" },
      { name: "sugar", quantity: "2 tbsp" },
      { name: "vanilla extract", quantity: "1 tsp" },
      { name: "butter", quantity: "for cooking" }
    ],
    instructions: [
      { step: 1, description: "In a bowl, mix flour, sugar, and baking powder" },
      { step: 2, description: "In another bowl, mash bananas and mix with milk, egg, vanilla" },
      { step: 3, description: "Combine wet and dry ingredients until just mixed" },
      { step: 4, description: "Heat a non-stick pan with butter over medium heat" },
      { step: 5, description: "Pour 1/4 cup batter for each pancake" },
      { step: 6, description: "Cook until bubbles form, then flip and cook other side" },
      { step: 7, description: "Serve with maple syrup or honey" }
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 3,
    imageUrl: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=400",
    cuisine: "American",
    difficulty: "Easy"
  }
];

async function addSampleData() {
  try {
    console.log('\n🌱 Adding fresh sample recipes...\n');
    
    await mongoose.connect('mongodb://localhost:27017/foodfusion');
    console.log('✅ Connected to MongoDB');
    
    // Add new recipes
    const inserted = await Recipe.insertMany(sampleRecipes);
    console.log(`✅ Added ${inserted.length} fresh recipes!\n`);
    
    console.log('📋 Recipes added:');
    inserted.forEach((recipe, index) => {
      console.log(`   ${index + 1}. ${recipe.title} (ID: ${recipe._id})`);
    });
    
    console.log('\n✨ Database is ready!');
    console.log('🚀 Now start your server: node server.js\n');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

addSampleData();