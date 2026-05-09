import React from 'react';

function RecipeDetails({ recipe, onClose }) {
  if (!recipe) return null;

  // Helper function to safely get instruction text from any format
  const getInstructionText = (instruction) => {
    if (typeof instruction === 'string') return instruction;
    if (typeof instruction === 'object' && instruction !== null) {
      // Handle format like {step: 1, description: "..."}
      if (instruction.description) return instruction.description;
      if (instruction.text) return instruction.text;
      if (instruction.step) return `Step ${instruction.step}: ${instruction.description || ''}`;
      return JSON.stringify(instruction);
    }
    return String(instruction);
  };

  // Helper function to safely get ingredient name
  const getIngredientName = (ing) => {
    if (typeof ing === 'string') return ing;
    if (typeof ing === 'object' && ing !== null) return ing.name || ing.ingredient || 'Ingredient';
    return 'Ingredient';
  };

  // Helper function to safely get ingredient quantity
  const getIngredientQuantity = (ing) => {
    if (typeof ing === 'string') return '';
    if (typeof ing === 'object' && ing !== null) return ing.quantity || '';
    return '';
  };

  return (
    <div style={styles.modal}>
      <div style={styles.modalContent}>
        
        <button onClick={onClose} style={styles.closeBtn}>✕</button>

        <img 
          src={recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'} 
          alt={recipe.title}
          style={styles.detailImage}
        />

        <h1 style={styles.detailTitle}>{recipe.title}</h1>

        <div style={styles.detailMeta}>
          <span>⏱️ Prep: {recipe.prepTime || 0} min</span>
          <span>🍳 Cook: {recipe.cookTime || 0} min</span>
          <span>🍽️ Servings: {recipe.servings || 1}</span>
          <span>📊 {recipe.difficulty || 'Medium'}</span>
        </div>

        <p style={styles.detailDescription}>
          {recipe.description || "A delicious AI-generated recipe just for you!"}
        </p>

        {/* INGREDIENTS */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>🛒 Ingredients</h2>
          <ul style={styles.ingredientsList}>
            {recipe.ingredients?.map((ing, index) => (
              <li key={index} style={styles.ingredientItem}>
                <span style={styles.ingredientName}>{getIngredientName(ing)}</span>
                <span style={styles.ingredientQty}>{getIngredientQuantity(ing)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* INSTRUCTIONS - NOW SAFE */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>👨‍🍳 Instructions</h2>
          <ol style={styles.instructionsList}>
            {recipe.instructions?.map((instruction, index) => (
              <li key={index} style={styles.instructionItem}>
                {getInstructionText(instruction)}
              </li>
            ))}
          </ol>
        </div>

      </div>
    </div>
  );
}

const styles = {
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000
  },

  modalContent: {
    background: 'linear-gradient(135deg, #ffffff, #f8f9ff, #ffe6fa)',
    borderRadius: '20px',
    maxWidth: '850px',
    width: '90%',
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: '25px',
    boxShadow: '0 15px 40px rgba(0,0,0,0.3)',
    position: 'relative'
  },

  closeBtn: {
    position: 'absolute',
    top: '15px',
    right: '20px',
    fontSize: '22px',
    border: 'none',
    background: 'linear-gradient(90deg, #ff6b6b, #feca57, #48dbfb)',
    color: 'white',
    borderRadius: '50%',
    width: '35px',
    height: '35px',
    cursor: 'pointer'
  },

  detailImage: {
    width: '100%',
    height: '280px',
    objectFit: 'cover',
    borderRadius: '15px',
    marginBottom: '20px'
  },

  detailTitle: {
    fontSize: '2.2rem',
    fontWeight: 'bold',
    textAlign: 'center',
    background: 'linear-gradient(90deg, #ff6a88, #ff9a9e, #fbc2eb)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '15px'
  },

  detailMeta: {
    display: 'flex',
    justifyContent: 'center',
    gap: '15px',
    flexWrap: 'wrap',
    padding: '12px',
    borderRadius: '12px',
    background: 'linear-gradient(90deg, #667eea, #764ba2, #ff6a88)',
    color: 'white',
    fontWeight: 'bold',
    marginBottom: '20px'
  },

  detailDescription: {
    fontSize: '1.1rem',
    textAlign: 'center',
    color: '#444',
    marginBottom: '25px'
  },

  section: {
    marginBottom: '25px'
  },

  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginBottom: '15px',
    background: 'linear-gradient(90deg, #00c6ff, #0072ff, #43e97b)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },

  ingredientsList: {
    listStyle: 'none',
    padding: 0
  },

  ingredientItem: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px',
    marginBottom: '8px',
    borderRadius: '8px',
    background: 'linear-gradient(90deg, #fdfbfb, #ebedee)'
  },

  ingredientName: {
    fontWeight: 'bold',
    color: '#333'
  },

  ingredientQty: {
    color: '#666'
  },

  instructionsList: {
    paddingLeft: '20px'
  },

  instructionItem: {
    marginBottom: '12px',
    padding: '10px',
    borderRadius: '8px',
    background: 'linear-gradient(90deg, #e0c3fc, #8ec5fc, #f093fb)',
    color: '#222'
  }
};

export default RecipeDetails;