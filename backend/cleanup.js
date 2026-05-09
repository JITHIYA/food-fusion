// backend/cleanup.js
const mongoose = require('mongoose');
const Recipe = require('./models/Recipe');

async function cleanupDatabase() {
  try {
    console.log('\n🧹 Starting database cleanup...\n');
    
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/foodfusion');
    console.log('✅ Connected to MongoDB');
    
    // Delete ALL recipes
    const deleted = await Recipe.deleteMany({});
    console.log(`🗑️  Deleted ${deleted.deletedCount} recipes from database`);
    
    console.log('\n✨ Database is now clean!\n');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

cleanupDatabase();