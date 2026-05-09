// frontend/src/components/SubstitutionModal.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

function SubstitutionModal({ ingredient, recipeTitle, onClose }) {
  const [substitutes, setSubstitutes] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  // Wrap fetchSubstitutions in useCallback to prevent infinite loops
  const fetchSubstitutions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_URL}/ai/substitute`, { 
        ingredient, 
        recipeContext: recipeTitle 
      });
      setSubstitutes(response.data.substitutes);
    } catch (error) {
      console.error('Error:', error);
      setSubstitutes(null);
    } finally {
      setIsLoading(false);
    }
  }, [ingredient, recipeTitle]); // Dependencies for useCallback

  useEffect(() => {
    fetchSubstitutions();
  }, [fetchSubstitutions]); // Now fetchSubstitutions is included

  return (
    <div style={styles.modal}>
      <div style={styles.modalContent}>
        <button onClick={onClose} style={styles.closeBtn}>✕</button>
        
        <h2 style={styles.title}>🔄 Ingredient Substitutions</h2>
        <p style={styles.subtitle}>
          Don't have <strong>{ingredient}</strong>? Try these alternatives:
        </p>

        {isLoading ? (
          <div style={styles.loading}>Finding substitutes...</div>
        ) : substitutes && substitutes.length > 0 ? (
          <div style={styles.substitutesList}>
            {substitutes.map((sub, index) => (
              <div key={index} style={styles.substituteCard}>
                <div style={styles.substituteName}>{sub.substitute}</div>
                <div style={styles.substituteRatio}>
                  <strong>Ratio:</strong> {sub.ratio}
                </div>
                <div style={styles.substituteNotes}>{sub.notes}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.error}>Could not find substitutions. Try checking online!</div>
        )}

        <button onClick={onClose} style={styles.closeButton}>Close</button>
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
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000
  },
  modalContent: {
    background: 'white',
    borderRadius: '20px',
    width: '90%',
    maxWidth: '500px',
    padding: '25px',
    position: 'relative',
    maxHeight: '80vh',
    overflowY: 'auto'
  },
  closeBtn: {
    position: 'absolute',
    top: '15px',
    right: '20px',
    fontSize: '24px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#666'
  },
  title: {
    marginBottom: '10px',
    color: '#2d3748'
  },
  subtitle: {
    marginBottom: '20px',
    color: '#718096'
  },
  substitutesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginBottom: '20px'
  },
  substituteCard: {
    background: '#f7fafc',
    padding: '15px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0'
  },
  substituteName: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: '8px'
  },
  substituteRatio: {
    fontSize: '0.85rem',
    color: '#48bb78',
    marginBottom: '5px'
  },
  substituteNotes: {
    fontSize: '0.85rem',
    color: '#718096'
  },
  loading: {
    textAlign: 'center',
    padding: '30px',
    color: '#718096'
  },
  error: {
    textAlign: 'center',
    padding: '30px',
    color: '#fc8181'
  },
  closeButton: {
    width: '100%',
    padding: '10px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px'
  }
};

export default SubstitutionModal;