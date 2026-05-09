// backend/list-models.js
require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

async function listAvailableModels() {
  console.log('\n🔍 Finding which models your API key can access...\n');
  
  const ai = new GoogleGenAI({});
  
  try {
    // This API call returns ALL models your key can access
    const models = await ai.models.list();
    
    console.log('✅ Models available to YOU:\n');
    
    models.forEach(model => {
      const name = model.name || model;
      console.log(`   📦 ${name}`);
    });
    
    console.log(`\n📊 Total models found: ${models.length}`);
    console.log('\n💡 Use one of these model names in your code!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n⚠️ If this fails, your API key might need to be recreated.');
    console.log('Go to: https://aistudio.google.com/');
    console.log('Create a NEW API key with a NEW project\n');
  }
}

listAvailableModels();