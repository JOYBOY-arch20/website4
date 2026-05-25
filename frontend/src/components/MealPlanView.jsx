import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import '../styles/freshlogic.css';

export default function MealPlansView({ mealPlan, inventory }) {
  const [activeDay, setActiveDay] = useState('MON');
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [showAllRecipesModal, setShowAllRecipesModal] = useState(false); // New state for "View All Recipes" modal
  const [showSeasonalInfo, setShowSeasonalInfo] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiBaseUrl = import.meta.env.VITE_APP_API_URL || '';
        const baseUrl = apiBaseUrl.endsWith('/') ? apiBaseUrl : `${apiBaseUrl}/`;
        const token = localStorage.getItem('accessToken');
        const headers = { Authorization: `Bearer ${token}` };
        const [recipeRes, metaRes] = await Promise.all([
          axios.get(`${baseUrl}recipes/`, { headers }),
          axios.get(`${baseUrl}meal-plans/meta/`, { headers })
        ]);
        setRecipes(Array.isArray(recipeRes.data) ? recipeRes.data : []);
        setMeta(metaRes.data);
      } catch (err) {
        console.error("Error fetching meal plan metadata:", err);
      }
    };
    fetchData();
  }, []);

  const currentDayMeals = useMemo(() => {
    // Ensure mealPlan and meals exist and meals is an array before filtering
    const mealsArray = mealPlan?.meals;
    if (!Array.isArray(mealsArray)) return [];
    return mealsArray.filter(meal => meal.day === activeDay);
  }, [mealPlan, activeDay]);

  const days = useMemo(() => (meta ? Object.keys(meta.days) : ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']), [meta]);
  const activeDayName = useMemo(() => (meta ? meta.days[activeDay] : 'Monday'), [meta, activeDay]);

  const nutritionData = useMemo(() => {
    const calories = currentDayMeals.reduce((sum, m) => sum + (m.recipe_calories || 0), 0);
    return { protein: 0, carbs: 0, fats: 0, calories }; // Macros aren't in the model yet
  }, [currentDayMeals]);

  // Helper to calculate the specific date for each day tab
  const getDayDate = (startDate, index) => {
    const date = new Date(startDate + 'T00:00:00'); // Use T00:00:00 to avoid timezone shifts
    date.setDate(date.getDate() + index);
    return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  };

  return (
    <div className="meal-plans-view">
      <div className="view-header">
        <div>
          <h1>Meal Plans & Recipes</h1>
          <p>Plan your week with meals based on what's currently in your greenhouse.</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
          <button className="btn btn-secondary">⚙️ Preferences</button>
          <button className="btn btn-primary">+ Create Custom Plan</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-2xl)', marginBottom: 'var(--space-2xl)' }}>
        {/* Weekly Planner */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Weekly Planner</h3>
          </div>

          {/* Day Tabs */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 'var(--space-md)',
            marginBottom: 'var(--space-xl)'
          }}>
            {days.map((day, idx) => (
              <button
                key={day}
                onClick={() => setActiveDay(day)}
                style={{
                  padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-lg)',
                  border: activeDay === day ? '2px solid var(--color-primary)' : '2px solid var(--color-border)',
                  backgroundColor: activeDay === day ? 'var(--color-primary-pale)' : 'var(--color-bg-tertiary)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: activeDay === day ? '700' : '500',
                  color: activeDay === day ? 'var(--color-primary)' : 'var(--color-text-primary)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <div>{day}</div>
                <div style={{ fontSize: '0.7rem', marginTop: '2px', opacity: 0.7 }}>
                  {mealPlan ? getDayDate(mealPlan.week_starting, idx) : ''}
                </div>
              </button>
            ))}
          </div>

          {/* Meals for Selected Day */}
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: 'var(--space-lg)' }}>
              {activeDayName}'s Meals
            </h4>

            {!mealPlan && <p>No meal plan active. Create one to start planning.</p>}
            
            {currentDayMeals.length === 0 && mealPlan && (
              <p style={{ color: 'var(--color-text-tertiary)' }}>No meals planned for today.</p>
            )}

            {currentDayMeals.map((meal) => (
              <div
                key={meal.id}
                style={{
                  padding: 'var(--space-lg)',
                  marginBottom: 'var(--space-md)',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--color-bg-tertiary)',
                  borderLeft: '4px solid var(--color-primary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', fontWeight: '600', marginBottom: '4px' }}>
                    {meal.meal_type_display}
                  </div>
                  <div style={{ fontWeight: '600' }}>{meal.recipe_name || 'No recipe selected'}</div>
                </div>
                <button
                  className="btn-icon btn-secondary btn-small"
                  onClick={() => {
                    const fullRecipe = recipes.find(r => r.id === meal.recipe);
                    setSelectedRecipe(fullRecipe || { name: meal.recipe_name });
                    setShowRecipeModal(true);
                  }}
                >
                  👁️
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Nutrition Snapshot */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 'var(--space-lg)' }}>Nutrition Snapshot</h3>
          <div style={{
            padding: 'var(--space-xl)',
            backgroundColor: 'var(--color-primary-pale)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: 'var(--space-lg)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--color-primary)', marginBottom: '4px' }}>
              {nutritionData.calories}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
              Total Daily Calories
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: '600' }}>Protein</span>
                <span style={{ color: 'var(--color-text-secondary)' }}>{nutritionData.protein}g / 150g</span>
              </div>
              <div style={{
                height: '6px',
                backgroundColor: 'var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: '0%',
                  backgroundColor: 'var(--color-danger)'
                }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: '600' }}>Carbs</span>
                <span style={{ color: 'var(--color-text-secondary)' }}>{nutritionData.carbs}g / 300g</span>
              </div>
              <div style={{
                height: '6px',
                backgroundColor: 'var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: '0%',
                  backgroundColor: 'var(--color-warning)'
                }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: '600' }}>Fats</span>
                <span style={{ color: 'var(--color-text-secondary)' }}>{nutritionData.fats}g / 75g</span>
              </div>
              <div style={{
                height: '6px',
                backgroundColor: 'var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: '0%',
                  backgroundColor: 'var(--color-expiring)'
                }} />
              </div>
            </div>
          </div>

          <div style={{
            marginTop: 'var(--space-lg)',
            padding: 'var(--space-lg)',
            backgroundColor: 'var(--color-primary-50)',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-primary-700)', fontWeight: '600', textTransform: 'uppercase', marginBottom: '4px' }}>
              Seasonal Focus
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--color-primary-600)', fontWeight: '500' }}>
              Kale & Leafy Greens
            </div>
            <button 
              className="btn btn-secondary" 
              style={{ width: '100%', marginTop: 'var(--space-md)', fontSize: '0.85rem' }} 
              onClick={() => setShowSeasonalInfo(!showSeasonalInfo)}
            >
              {showSeasonalInfo ? '🔼 Show Less' : '🌱 Read More'}
            </button>
            {showSeasonalInfo && (
              <p style={{ marginTop: 'var(--space-md)', fontSize: '0.85rem', color: 'var(--color-text-secondary)', textAlign: 'left', lineHeight: '1.5' }}>
                Leafy greens like kale are packed with vitamins A, C, and K, and are rich in antioxidants. They support bone health, boost immunity, and can help reduce the risk of chronic diseases. Incorporating them into your diet regularly is a great way to enhance overall well-being.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Suggested Recipes */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Suggested for You</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              100% in stock recipes
            </p>
          </div>
          <button className="btn btn-secondary btn-small" onClick={() => setShowAllRecipesModal(true)}>View All Recipes</button>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: 'var(--space-lg)',
          marginTop: 'var(--space-lg)'
        }}>
          {Array.isArray(recipes) && recipes.slice(0, 3).map(recipe => (
            <div
              key={recipe.id}
              style={{
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                backgroundColor: 'var(--color-bg-tertiary)',
                cursor: 'pointer',
                transition: 'all var(--transition-normal)',
                transform: 'scale(1)',
                display: 'flex',
                flexDirection: 'column'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              onClick={() => {
                setSelectedRecipe(recipe);
                setShowRecipeModal(true);
              }}
            >
              <div style={{
                height: '120px',
                backgroundColor: 'var(--color-primary-pale)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem'
              }}>
                {recipe.image}
              </div>
              <div style={{ padding: 'var(--space-lg)' }}>
                <h4 style={{ fontWeight: '600', marginBottom: '4px', fontSize: '0.95rem' }}>
                  {recipe.name}
                </h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
                  {recipe.description}
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-md)', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
                  <span>⏱️ {recipe.prep_time}m</span>
                  <span>👥 {recipe.servings}</span>
                </div>
                <span className="badge badge-success" style={{ fontSize: '0.75rem' }}>
                  100% In Stock
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recipe Details Modal */}
      {showRecipeModal && selectedRecipe && (
        <div className="modal-overlay" onClick={() => setShowRecipeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedRecipe.name}</h2>
            </div>
            
            <div className="modal-body" style={{ marginTop: 'var(--space-lg)' }}>
              {selectedRecipe.description && (
                <p style={{ marginBottom: 'var(--space-lg)' }}>{selectedRecipe.description}</p>
              )}
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                <div><strong>⏱️ Prep:</strong> {selectedRecipe.prep_time || '--'}m</div>
                <div><strong>👥 Servings:</strong> {selectedRecipe.servings || '--'}</div>
                <div><strong>📊 Difficulty:</strong> {selectedRecipe.difficulty || '--'}</div>
                <div><strong>🔥 Calories:</strong> {selectedRecipe.calories || '--'} kcal</div>
              </div>

              {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 ? (
                <div>
                  <h4 style={{ marginBottom: 'var(--space-sm)' }}>Ingredients</h4>
                  <ul style={{ paddingLeft: 'var(--space-lg)', color: 'var(--color-text-secondary)' }}>
                    {selectedRecipe.ingredients.map((ing, i) => (
                      <li key={i} style={{ marginBottom: '4px' }}>
                        {ing.quantity} {ing.unit} {ing.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : selectedRecipe.id && <p style={{ color: 'var(--color-text-tertiary)' }}>No ingredients listed for this recipe.</p>}
            </div>

            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowRecipeModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* All Recipes Modal */}
      {showAllRecipesModal && (
        <div className="modal-overlay" onClick={() => setShowAllRecipesModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2 className="modal-title">All Recipes</h2>
            </div>
            
            <div className="modal-body" style={{ marginTop: 'var(--space-lg)', maxHeight: '60vh', overflowY: 'auto' }}>
              {recipes.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--space-lg)' }}>
                  {recipes.map(recipe => (
                    <div
                      key={recipe.id}
                      style={{
                        borderRadius: 'var(--radius-lg)',
                        overflow: 'hidden',
                        backgroundColor: 'var(--color-bg-tertiary)',
                        cursor: 'pointer',
                        transition: 'all var(--transition-normal)',
                        transform: 'scale(1)',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                      onClick={() => {
                        setSelectedRecipe(recipe);
                        setShowRecipeModal(true);
                        setShowAllRecipesModal(false); // Close this modal when opening recipe details
                      }}
                    >
                      <div style={{ height: '80px', backgroundColor: 'var(--color-primary-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                        {recipe.image || '🍽️'}
                      </div>
                      <div style={{ padding: 'var(--space-md)' }}>
                        <h4 style={{ fontWeight: '600', marginBottom: '4px', fontSize: '0.9rem' }}>{recipe.name}</h4>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{recipe.prep_time}m | {recipe.servings} servings</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--color-text-tertiary)', textAlign: 'center' }}>No recipes found. Add some in the admin panel!</p>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowAllRecipesModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}