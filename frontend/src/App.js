// frontend/src/App.js - Bright & Vibrant UI
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import RecipeDetails from './components/RecipeDetails';
import AIMagicChef from './components/AIMagicChef';
import SubstitutionModal from './components/SubstitutionModal';
import './App.css';

function App() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ingredient, setIngredient] = useState('');
  const [ingredientsList, setIngredientsList] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  
  // AI States
  const [showSubstitutionModal, setShowSubstitutionModal] = useState(false);
  const [selectedMissingIngredient, setSelectedMissingIngredient] = useState('');
  const [selectedRecipeForSub, setSelectedRecipeForSub] = useState('');
  
  const [newRecipe, setNewRecipe] = useState({
    title: '',
    description: '',
    ingredients: [{ name: '', quantity: '' }],
    instructions: [{ step: 1, description: '' }],
    prepTime: '',
    cookTime: '',
    servings: '',
    imageUrl: '',
    difficulty: 'Medium'
  });

  // API calls
  const API_URL = 'http://localhost:5000/api';

  const getRecipes = async () => {
    try {
      const response = await axios.get(`${API_URL}/recipes`);
      return response.data;
    } catch (error) {
      console.error('Error:', error);
      return [];
    }
  };

  const deleteRecipe = async (id) => {
    try {
      await axios.delete(`${API_URL}/recipes/${id}`);
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  };

  const createRecipe = async (recipe) => {
    try {
      const response = await axios.post(`${API_URL}/recipes`, recipe);
      return response.data;
    } catch (error) {
      console.error('Error:', error);
      return null;
    }
  };

  const searchByIngredients = async (ingredients) => {
    try {
      const response = await axios.post(`${API_URL}/recipes/search/ingredients`, { ingredients });
      return response.data;
    } catch (error) {
      console.error('Error:', error);
      return [];
    }
  };

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    setLoading(true);
    const data = await getRecipes();
    setRecipes(data);
    setSearchMode(false);
    setLoading(false);
  };

  const handleAddIngredient = () => {
    if (ingredient.trim()) {
      setIngredientsList([...ingredientsList, ingredient.trim().toLowerCase()]);
      setIngredient('');
    }
  };

  const handleRemoveIngredient = (index) => {
    setIngredientsList(ingredientsList.filter((_, i) => i !== index));
  };

  const handleSearch = async () => {
    if (ingredientsList.length === 0) return;
    
    setLoading(true);
    const data = await searchByIngredients(ingredientsList);
    setRecipes(data);
    setSearchMode(true);
    setLoading(false);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      const success = await deleteRecipe(id);
      if (success) {
        alert('Recipe deleted successfully!');
        loadRecipes();
      } else {
        alert('Failed to delete recipe');
      }
    }
  };

  const handleAddRecipe = async (e) => {
    e.preventDefault();
    const newRecipeData = {
      ...newRecipe,
      prepTime: parseInt(newRecipe.prepTime) || 0,
      cookTime: parseInt(newRecipe.cookTime) || 0,
      servings: parseInt(newRecipe.servings) || 1,
      instructions: newRecipe.instructions.filter(inst => inst.description.trim())
    };
    
    const saved = await createRecipe(newRecipeData);
    if (saved) {
      alert('Recipe added successfully!');
      setShowAddForm(false);
      loadRecipes();
      setNewRecipe({
        title: '',
        description: '',
        ingredients: [{ name: '', quantity: '' }],
        instructions: [{ step: 1, description: '' }],
        prepTime: '',
        cookTime: '',
        servings: '',
        imageUrl: '',
        difficulty: 'Medium'
      });
    } else {
      alert('Failed to add recipe');
    }
  };

  const handleIngredientChange = (index, field, value) => {
    const newIngredients = [...newRecipe.ingredients];
    newIngredients[index][field] = value;
    setNewRecipe({ ...newRecipe, ingredients: newIngredients });
  };

  const addIngredientField = () => {
    setNewRecipe({
      ...newRecipe,
      ingredients: [...newRecipe.ingredients, { name: '', quantity: '' }]
    });
  };

  const handleInstructionChange = (index, value) => {
    const newInstructions = [...newRecipe.instructions];
    newInstructions[index].description = value;
    setNewRecipe({ ...newRecipe, instructions: newInstructions });
  };

  const addInstructionField = () => {
    setNewRecipe({
      ...newRecipe,
      instructions: [...newRecipe.instructions, { step: newRecipe.instructions.length + 1, description: '' }]
    });
  };

  const handleRecipeClick = (recipe) => {
    setSelectedRecipe(recipe);
  };

  const handleAIRecipeGenerated = (recipe) => {
    console.log('🎉 AI Recipe Generated:', recipe);
    setSelectedRecipe(recipe);
    setRecipes(prevRecipes => [recipe, ...prevRecipes]);
    alert(`✨ New recipe created: ${recipe.title}\nClick on it to view details!`);
  };

  return (
    <div className="food-fusion-app">
      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Food Fusion</h1>
          <p className="hero-subtitle">Discover amazing recipes with ingredients you already have</p>
          <div className="hero-accent"></div>
        </div>
      </header>

      <div className="container">
        {selectedRecipe && (
          <RecipeDetails 
            recipe={selectedRecipe} 
            onClose={() => setSelectedRecipe(null)} 
          />
        )}

        {showSubstitutionModal && (
          <SubstitutionModal
            ingredient={selectedMissingIngredient}
            recipeTitle={selectedRecipeForSub}
            onClose={() => setShowSubstitutionModal(false)}
          />
        )}

        {/* Search Card */}
        <div className="search-card">
          <div className="search-input-wrapper">
            <input
              type="text"
              className="search-input"
              value={ingredient}
              onChange={(e) => setIngredient(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddIngredient()}
              placeholder="Enter an ingredient (e.g., chicken, tomato, cheese)"
            />
            <button className="btn-add" onClick={handleAddIngredient}>
              Add
            </button>
          </div>

          <div className="ingredients-tags">
            {ingredientsList.map((item, index) => (
              <span key={index} className="ingredient-tag">
                {item}
                <button onClick={() => handleRemoveIngredient(index)} className="remove-tag">×</button>
              </span>
            ))}
          </div>

          <div className="action-buttons">
            {ingredientsList.length > 0 && (
              <button className="btn-primary" onClick={handleSearch}>
                Find Recipes
              </button>
            )}
            {searchMode && (
              <button className="btn-secondary" onClick={loadRecipes}>
                Show All Recipes
              </button>
            )}
            <button className="btn-outline" onClick={() => setShowAddForm(!showAddForm)}>
              Add New Recipe
            </button>
          </div>
        </div>

        <AIMagicChef 
          availableIngredients={ingredientsList} 
          onRecipeGenerated={handleAIRecipeGenerated} 
        />

        {/* Add Recipe Modal */}
        {showAddForm && (
          <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">Add New Recipe</h2>
              <form onSubmit={handleAddRecipe}>
                <input
                  type="text"
                  placeholder="Recipe Title *"
                  value={newRecipe.title}
                  onChange={(e) => setNewRecipe({...newRecipe, title: e.target.value})}
                  required
                  className="form-input"
                />
                <textarea
                  placeholder="Description *"
                  value={newRecipe.description}
                  onChange={(e) => setNewRecipe({...newRecipe, description: e.target.value})}
                  required
                  className="form-textarea"
                />
                
                <h4 className="form-section-title">Ingredients</h4>
                {newRecipe.ingredients.map((ing, index) => (
                  <div key={index} className="form-row-inline">
                    <input
                      type="text"
                      placeholder="Ingredient name"
                      value={ing.name}
                      onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                      required
                      className="form-input-flex"
                    />
                    <input
                      type="text"
                      placeholder="Quantity"
                      value={ing.quantity}
                      onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                      required
                      className="form-input-small"
                    />
                  </div>
                ))}
                <button type="button" onClick={addIngredientField} className="btn-small">
                  + Add Ingredient
                </button>
                
                <h4 className="form-section-title">Instructions</h4>
                {newRecipe.instructions.map((inst, index) => (
                  <div key={index} className="form-row-instruction">
                    <span className="step-badge">Step {inst.step}</span>
                    <textarea
                      placeholder="Instruction description"
                      value={inst.description}
                      onChange={(e) => handleInstructionChange(index, e.target.value)}
                      required
                      className="form-textarea-small"
                    />
                  </div>
                ))}
                <button type="button" onClick={addInstructionField} className="btn-small">
                  + Add Step
                </button>
                
                <div className="form-row-three">
                  <input
                    type="number"
                    placeholder="Prep Time (min)"
                    value={newRecipe.prepTime}
                    onChange={(e) => setNewRecipe({...newRecipe, prepTime: e.target.value})}
                    className="form-input"
                  />
                  <input
                    type="number"
                    placeholder="Cook Time (min)"
                    value={newRecipe.cookTime}
                    onChange={(e) => setNewRecipe({...newRecipe, cookTime: e.target.value})}
                    className="form-input"
                  />
                  <input
                    type="number"
                    placeholder="Servings"
                    value={newRecipe.servings}
                    onChange={(e) => setNewRecipe({...newRecipe, servings: e.target.value})}
                    className="form-input"
                  />
                </div>
                
                <input
                  type="text"
                  placeholder="Image URL (optional)"
                  value={newRecipe.imageUrl}
                  onChange={(e) => setNewRecipe({...newRecipe, imageUrl: e.target.value})}
                  className="form-input"
                />
                
                <select
                  value={newRecipe.difficulty}
                  onChange={(e) => setNewRecipe({...newRecipe, difficulty: e.target.value})}
                  className="form-select"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
                
                <div className="modal-buttons">
                  <button type="submit" className="btn-save">Save Recipe</button>
                  <button type="button" onClick={() => setShowAddForm(false)} className="btn-cancel">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Recipes Section */}
        <section className="recipes-section">
          <h2 className="section-title">{searchMode ? 'Search Results' : 'All Recipes'}</h2>
          
          {loading ? (
            <div className="loading-container">
              <div className="loader"></div>
              <p>Loading delicious recipes...</p>
            </div>
          ) : recipes.length === 0 ? (
            <div className="empty-state">
              <p>No recipes found. Try adding some!</p>
            </div>
          ) : (
            <div className="recipes-grid">
              {recipes.map((recipe) => (
                <div 
                  key={recipe._id || recipe.title} 
                  className="recipe-card"
                  onClick={() => handleRecipeClick(recipe)}
                >
                  <div className="recipe-image-wrapper">
                    <img 
                      src={recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'} 
                      alt={recipe.title}
                      className="recipe-image"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400';
                      }}
                    />
                    <div className="recipe-difficulty-badge">
                      {recipe.difficulty || 'Medium'}
                    </div>
                  </div>
                  <div className="recipe-content">
                    <h3 className="recipe-title">{recipe.title}</h3>
                    <p className="recipe-description">{recipe.description?.substring(0, 80)}...</p>
                    <div className="recipe-meta">
                      <span className="meta-item">⏱️ {(recipe.prepTime || 0) + (recipe.cookTime || 0)} min</span>
                      <span className="meta-item">🍽️ {recipe.servings || 1} servings</span>
                    </div>
                    {recipe.matchPercentage && (
                      <div className="match-percentage">
                        🎯 {recipe.matchPercentage}% match
                      </div>
                    )}
                    <button onClick={(e) => handleDelete(recipe._id, e)} className="btn-delete">
                      Delete Recipe
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        const missing = prompt("Which ingredient are you missing?");
                        if (missing) {
                          setSelectedMissingIngredient(missing);
                          setSelectedRecipeForSub(recipe.title);
                          setShowSubstitutionModal(true);
                        }
                      }} 
                      className="btn-substitute"
                    >
                      Missing an ingredient?
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <style>{`
        .food-fusion-app {
          min-height: 100vh;
          background: linear-gradient(145deg, #fff5f0 0%, #ffe8e0 30%, #fff0e6 70%, #ffe0cc 100%);
          position: relative;
        }

        .hero-section {
          position: relative;
          height: 380px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          overflow: hidden;
          background: linear-gradient(135deg, #ff6b6b 0%, #feca57 50%, #ff9f43 100%);
        }

        .hero-section::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.25) 0%, transparent 70%);
          animation: rotate 20s linear infinite;
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .hero-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(145deg, rgba(255, 107, 107, 0.2), rgba(255, 159, 67, 0.15));
        }

        .hero-content {
          position: relative;
          z-index: 1;
        }

        .hero-title {
          font-family: 'Playfair Display', serif;
          font-size: 5rem;
          font-weight: 700;
          background: linear-gradient(135deg, #ffffff, #fff5e6, #ffe0b3);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          margin-bottom: 1rem;
          letter-spacing: -0.02em;
          animation: fadeInUp 0.8s ease;
        }

        .hero-subtitle {
          font-size: 1.25rem;
          color: rgba(255, 255, 255, 0.95);
          max-width: 500px;
          margin: 0 auto;
          animation: fadeInUp 0.8s ease 0.1s both;
        }

        .hero-accent {
          width: 80px;
          height: 3px;
          background: linear-gradient(90deg, #fff5e6, #ffd89b, #ffb347);
          margin: 1.5rem auto 0;
          border-radius: 3px;
          animation: fadeInUp 0.8s ease 0.2s both;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .container {
          max-width: 1400px;
          margin: -60px auto 0;
          padding: 0 24px 48px;
          position: relative;
          z-index: 2;
        }

        .search-card {
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(10px);
          border-radius: 28px;
          padding: 28px 32px;
          margin-bottom: 32px;
          box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.3);
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .search-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 25px 40px -12px rgba(0, 0, 0, 0.15);
        }

        .search-input-wrapper {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
        }

        .search-input {
          flex: 1;
          padding: 14px 20px;
          border: 2px solid #ffe0cc;
          border-radius: 16px;
          font-size: 16px;
          transition: all 0.3s;
          font-family: 'Inter', sans-serif;
          background: #ffffff;
        }

        .search-input:focus {
          outline: none;
          border-color: #feca57;
          box-shadow: 0 0 0 3px rgba(254, 202, 87, 0.2);
        }

        .btn-add {
          padding: 14px 28px;
          background: linear-gradient(135deg, #ff6b6b, #ff9f43);
          color: white;
          border: none;
          border-radius: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .btn-add:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px -5px rgba(255, 107, 107, 0.4);
        }

        .ingredients-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 24px;
        }

        .ingredient-tag {
          background: linear-gradient(135deg, #ff6b6b, #ff9f43);
          color: white;
          padding: 6px 14px 6px 18px;
          border-radius: 40px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }

        .remove-tag {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .action-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .btn-primary {
          padding: 12px 28px;
          background: linear-gradient(135deg, #ff6b6b, #ff9f43);
          color: white;
          border: none;
          border-radius: 40px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px -5px rgba(255, 107, 107, 0.4);
        }

        .btn-secondary {
          padding: 12px 28px;
          background: linear-gradient(135deg, #48bb78, #38a169);
          color: white;
          border: none;
          border-radius: 40px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-secondary:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px -5px rgba(72, 187, 120, 0.4);
        }

        .btn-outline {
          padding: 12px 28px;
          background: transparent;
          border: 2px solid #ff6b6b;
          color: #ff6b6b;
          font-weight: 600;
          border-radius: 40px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-outline:hover {
          background: linear-gradient(135deg, #ff6b6b, #ff9f43);
          border-color: transparent;
          color: white;
        }

        .recipes-section {
          margin-top: 48px;
        }

        .section-title {
          font-size: 2rem;
          font-weight: 600;
          background: linear-gradient(135deg, #ff6b6b, #ff9f43);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          margin-bottom: 32px;
          font-family: 'Playfair Display', serif;
        }

        .recipes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 28px;
        }

        .recipe-card {
          background: white;
          border-radius: 24px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
        }

        .recipe-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 40px -12px rgba(0, 0, 0, 0.2);
        }

        .recipe-image-wrapper {
          position: relative;
          height: 200px;
          overflow: hidden;
        }

        .recipe-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s;
        }

        .recipe-card:hover .recipe-image {
          transform: scale(1.05);
        }

        .recipe-difficulty-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(5px);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }

        .recipe-content {
          padding: 20px;
        }

        .recipe-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1a202c;
          margin-bottom: 8px;
        }

        .recipe-description {
          color: #718096;
          font-size: 0.875rem;
          line-height: 1.5;
          margin-bottom: 12px;
        }

        .recipe-meta {
          display: flex;
          gap: 16px;
          margin-bottom: 16px;
          font-size: 0.8rem;
          color: #a0aec0;
        }

        .match-percentage {
          background: #fef3c7;
          color: #d97706;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          margin-bottom: 12px;
          display: inline-block;
        }

        .btn-delete {
          width: 100%;
          padding: 10px;
          background: linear-gradient(135deg, #fc8181, #f56565);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 500;
          margin-bottom: 8px;
          transition: all 0.2s;
        }

        .btn-delete:hover {
          transform: translateY(-1px);
          box-shadow: 0 5px 15px -5px rgba(252, 129, 129, 0.4);
        }

        .btn-substitute {
          width: 100%;
          padding: 10px;
          background: linear-gradient(135deg, #f6ad55, #ed8936);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .btn-substitute:hover {
          transform: translateY(-1px);
          box-shadow: 0 5px 15px -5px rgba(246, 173, 85, 0.4);
        }

        .loading-container {
          text-align: center;
          padding: 60px;
          color: #ff6b6b;
        }

        .loader {
          width: 48px;
          height: 48px;
          border: 3px solid #ffe0cc;
          border-radius: 50%;
          border-top-color: #ff6b6b;
          margin: 0 auto 20px;
          animation: spin 1s ease-in-out infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-state {
          text-align: center;
          padding: 60px;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 24px;
          color: #ff9f43;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-container {
          background: white;
          border-radius: 32px;
          padding: 32px;
          width: 90%;
          max-width: 600px;
          max-height: 85vh;
          overflow-y: auto;
        }

        .modal-title {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 24px;
          font-family: 'Playfair Display', serif;
          background: linear-gradient(135deg, #ff6b6b, #ff9f43);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .form-input, .form-textarea, .form-select {
          width: 100%;
          padding: 12px 16px;
          margin: 8px 0;
          border: 2px solid #ffe0cc;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          transition: all 0.2s;
        }

        .form-input:focus, .form-textarea:focus, .form-select:focus {
          outline: none;
          border-color: #ff9f43;
          box-shadow: 0 0 0 3px rgba(255, 159, 67, 0.1);
        }

        .form-textarea {
          min-height: 80px;
          resize: vertical;
        }

        .form-textarea-small {
          flex: 1;
          padding: 10px;
          border: 2px solid #ffe0cc;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          min-height: 60px;
        }

        .form-textarea-small:focus {
          outline: none;
          border-color: #ff9f43;
        }

        .form-section-title {
          font-size: 1rem;
          font-weight: 600;
          margin: 16px 0 8px;
          color: #ff6b6b;
        }

        .form-row-inline {
          display: flex;
          gap: 12px;
          margin-bottom: 10px;
        }

        .form-input-flex {
          flex: 2;
          padding: 10px;
          border: 2px solid #ffe0cc;
          border-radius: 12px;
          font-size: 14px;
        }

        .form-input-flex:focus {
          outline: none;
          border-color: #ff9f43;
        }

        .form-input-small {
          flex: 1;
          padding: 10px;
          border: 2px solid #ffe0cc;
          border-radius: 12px;
          font-size: 14px;
        }

        .form-input-small:focus {
          outline: none;
          border-color: #ff9f43;
        }

        .form-row-instruction {
          display: flex;
          gap: 12px;
          margin-bottom: 10px;
          align-items: flex-start;
        }

        .step-badge {
          background: linear-gradient(135deg, #ff6b6b, #ff9f43);
          color: white;
          padding: 8px 14px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 13px;
          min-width: 70px;
          text-align: center;
        }

        .form-row-three {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 12px;
          margin: 8px 0;
        }

        .btn-small {
          background: linear-gradient(135deg, #ffe0cc, #ffd4b8);
          color: #ff6b6b;
          padding: 8px 20px;
          border: none;
          border-radius: 40px;
          cursor: pointer;
          font-size: 13px;
          margin: 8px 0;
          transition: all 0.2s;
        }

        .btn-small:hover {
          transform: translateY(-1px);
        }

        .modal-buttons {
          display: flex;
          gap: 12px;
          margin-top: 24px;
        }

        .btn-save {
          flex: 1;
          padding: 14px;
          background: linear-gradient(135deg, #48bb78, #38a169);
          color: white;
          border: none;
          border-radius: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-save:hover {
          transform: translateY(-1px);
          box-shadow: 0 5px 15px -5px rgba(72, 187, 120, 0.4);
        }

        .btn-cancel {
          flex: 1;
          padding: 14px;
          background: linear-gradient(135deg, #a0aec0, #718096);
          color: white;
          border: none;
          border-radius: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-cancel:hover {
          transform: translateY(-1px);
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.5rem;
          }
          .hero-subtitle {
            font-size: 1rem;
          }
          .container {
            padding: 0 16px 32px;
          }
          .search-card {
            padding: 20px;
          }
          .recipes-grid {
            grid-template-columns: 1fr;
          }
          .form-row-three {
            grid-template-columns: 1fr;
          }
          .hero-section {
            height: 280px;
          }
          .action-buttons {
            flex-direction: column;
          }
          .btn-primary, .btn-secondary, .btn-outline {
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
}

export default App;