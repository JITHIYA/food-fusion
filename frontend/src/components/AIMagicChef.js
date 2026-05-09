// frontend/src/components/AIMagicChef.js
import React, { useState } from 'react';
import axios from 'axios';

function AIMagicChef({ availableIngredients, onRecipeGenerated }) {
  const [isLoading, setIsLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    dietary: '',
    cuisine: '',
    maxTime: ''
  });
  const [showPreferences, setShowPreferences] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  const generateAIRecipe = async (ingredients, preferences) => {
    try {
      const response = await axios.post(`${API_URL}/ai/generate-recipe`, { 
        ingredients, 
        preferences 
      });
      return response.data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  };

  const handleGenerate = async () => {
    if (availableIngredients.length === 0) {
      alert('Please add some ingredients first!');
      return;
    }

    setIsLoading(true);
    try {
      const response = await generateAIRecipe(availableIngredients, preferences);
      if (response.success) {
        onRecipeGenerated(response.recipe);
      } else {
        alert('Failed to generate recipe. Please try again.');
      }
    } catch (error) {
      console.error('Error generating recipe:', error);
      alert('Failed to generate recipe. Please make sure the backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.icon}>✨</span>
        <span style={styles.title}>AI Magic Chef</span>
        <button 
          onClick={() => setShowPreferences(!showPreferences)} 
          style={styles.toggleBtn}
        >
          {showPreferences ? '▼' : '▶'} Preferences
        </button>
      </div>

      {showPreferences && (
        <div style={styles.preferencesPanel}>
          <select
            value={preferences.dietary}
            onChange={(e) => setPreferences({...preferences, dietary: e.target.value})}
            style={styles.select}
          >
            <option value="">Dietary preference</option>
            <option value="non-vegetarian">Non-Vegetarian</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="gluten-free">Gluten-Free</option>
            <option value="keto">Keto</option>
          </select>

          <select
            value={preferences.cuisine}
            onChange={(e) => setPreferences({...preferences, cuisine: e.target.value})}
            style={styles.select}
          >
            <option value="">Cuisine</option>
            <option value="Italian">Italian</option>
            <option value="Indian">Indian</option>
            <option value="Chinese">Chinese</option>
            <option value="Mexican">Mexican</option>
            <option value="Japanese">Japanese</option>
            <option value="Thai">Thai</option>
          </select>

          <input
            type="number"
            placeholder="Max time (min)"
            value={preferences.maxTime}
            onChange={(e) => setPreferences({...preferences, maxTime: e.target.value})}
            style={styles.input}
          />
        </div>
      )}

      <button 
        onClick={handleGenerate} 
        disabled={isLoading || availableIngredients.length === 0}
        style={{
          ...styles.generateBtn,
          ...(isLoading || availableIngredients.length === 0 ? styles.disabled : {})
        }}
        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
      >
        {isLoading ? '🧙‍♂️ Brewing Magic Recipe...' : '🔮 Generate AI Recipe'}
      </button>

      {isLoading && (
        <div style={styles.loadingText}>
          ✨ AI is creating a unique recipe for you... ✨
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #ff6a88 100%)',
    borderRadius: '15px',
    padding: '20px',
    marginBottom: '20px',
    color: 'white',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '15px',
    flexWrap: 'wrap'
  },
  icon: {
    fontSize: '24px',
    color: '#ffeaa7'
  },
  title: {
    fontSize: '1.3rem',
    fontWeight: 'bold',
    flex: 1,
    background: 'linear-gradient(90deg, #ff9a9e, #fad0c4, #fbc2eb)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  toggleBtn: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  preferencesPanel: {
    background: 'rgba(255,255,255,0.15)',
    borderRadius: '10px',
    padding: '15px',
    marginBottom: '15px',
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  select: {
    flex: 1,
    minWidth: '140px',
    padding: '8px',
    borderRadius: '8px',
    border: 'none'
  },
  input: {
    flex: 1,
    minWidth: '140px',
    padding: '8px',
    borderRadius: '8px',
    border: 'none'
  },
  generateBtn: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  loadingText: {
    textAlign: 'center',
    marginTop: '15px',
    fontSize: '14px',
    background: 'linear-gradient(90deg, #00f2fe, #4facfe, #43e97b)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: 'bold'
  }
};

export default AIMagicChef;