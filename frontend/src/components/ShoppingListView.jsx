import React, { useState, useMemo } from 'react';
import '../styles/freshlogic.css';

export default function ShoppingListView({ shoppingList, onAdd, onDelete, totalValue }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Produce',
    quantity: 1,
    unit: 'units',
    estimated: 0,
    priority: 'normal'
  });

  const categories = ['Produce', 'Dairy & Eggs', 'Meat & Poultry', 'Bakery', 'Pantry', 'Beverages'];
  const priorities = ['low', 'normal', 'high'];

  const groupedByCategory = useMemo(() => {
    const grouped = {};
    categories.forEach(cat => {
      grouped[cat] = Array.isArray(shoppingList) 
        ? shoppingList.filter(item => item.category === cat) 
        : [];
    });
    return grouped;
  }, [shoppingList]);

  const totalEstimated = Array.isArray(shoppingList) ? shoppingList.reduce((sum, item) => sum + (parseFloat(item.estimated) || 0), 0) : 0;
  const itemCount = Array.isArray(shoppingList) ? shoppingList.length : 0;

  const handleAddItem = () => {
    if (newItem.name) {
      onAdd(newItem);
      setNewItem({
        name: '',
        category: 'Produce',
        quantity: 1,
        unit: 'units',
        estimated: 0,
        priority: 'normal'
      });
      setShowAddModal(false);
    }
  };

  return (
    <div className="shopping-list-view">
      <div className="view-header">
        <div>
          <h1>Market Run</h1>
          <p>Plan your groceries with precision. Items added from low-stock inventory are prioritized automatically.</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
          <button className="btn btn-secondary">🛒 ORDER FOR DELIVERY</button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ NEW ITEM</button>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        <div className="metric-card">
          <div className="metric-label">Items to Buy</div>
          <div className="metric-value">{itemCount}</div>
          <div className="metric-subtitle">In shopping list</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Estimated Cost</div>
          <div className="metric-value">${(totalEstimated || 0).toFixed(2)}</div>
          <div className="metric-subtitle">Total trip cost</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Pantry Value</div>
          <div className="metric-value">${(parseFloat(totalValue) || 0).toFixed(2)}</div>
          <div className="metric-subtitle">Current stock</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Top Category</div>
          <div className="metric-value" style={{ fontSize: '1.25rem' }}>🥬</div>
          <div className="metric-subtitle">Most items</div>
        </div>
      </div>

      {/* Shopping List by Category */}
      {itemCount > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2xl)' }}>
          {categories.map(category => {
            const items = groupedByCategory[category];
            if (items.length === 0) return null;

            const categoryTotal = items.reduce((sum, item) => sum + (parseFloat(item.estimated) || 0), 0);

            return (
              <div key={category} className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">{category}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                      {items.length} items • ${(categoryTotal || 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: 'var(--space-lg)'
                }}>
                  {items.map(item => (
                    <div
                      key={item.id}
                      style={{
                        padding: 'var(--space-lg)',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: 'var(--color-bg-tertiary)',
                        border: `2px solid ${
                          item.priority === 'high' ? 'var(--color-danger)' : 
                          item.priority === 'normal' ? 'var(--color-warning)' : 
                          'var(--color-text-tertiary)'
                        }`,
                        position: 'relative'
                      }}
                    >
                      {item.priority === 'high' && (
                        <div style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--color-danger)'
                        }} />
                      )}

                      <div style={{ marginBottom: 'var(--space-md)' }}>
                        <h4 style={{ fontWeight: '600', marginBottom: '4px' }}>
                          {item.name}
                        </h4>
                        <div style={{ display: 'flex', gap: 'var(--space-md)', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                          <span>{item.quantity} {item.unit}</span>
                          <span>•</span>
                          <span>${(parseFloat(item.estimated) || 0).toFixed(2)}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                        <button
                          className="btn-icon btn-secondary btn-small"
                          onClick={() => onDelete(item.id)}
                          title="Remove"
                        >
                          ✕
                        </button>
                        <button
                          className="btn btn-primary btn-small"
                          style={{ flex: 1, justifyContent: 'center' }}
                        >
                          📱 Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{
          textAlign: 'center',
          padding: 'var(--space-2xl)',
          color: 'var(--color-text-secondary)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: 'var(--space-lg)' }}>🛒</div>
          <h3>Your shopping list is empty</h3>
          <p style={{ marginTop: 'var(--space-md)' }}>
            Add items below or let FreshLogic suggest items based on your inventory.
          </p>
          <button className="btn btn-primary" style={{ marginTop: 'var(--space-lg)' }}>
            + ADD FIRST ITEM
          </button>
        </div>
      )}

      {/* Cost Breakdown */}
      {itemCount > 0 && (
        <div className="card" style={{ marginTop: 'var(--space-2xl)' }}>
          <h3 className="card-title" style={{ marginBottom: 'var(--space-lg)' }}>Cost Breakdown</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 'var(--space-2xl)'
          }}>
            <div>
              <div style={{
                padding: 'var(--space-lg)',
                backgroundColor: 'var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-lg)',
                marginBottom: 'var(--space-lg)'
              }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                  Estimated Total
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-primary)' }}>
                  ${(totalEstimated || 0).toFixed(2)}
                </div>
              </div>

              <div style={{
                padding: 'var(--space-lg)',
                backgroundColor: 'var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-lg)'
              }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                  Average Item Cost
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>
                  ${(itemCount > 0 ? totalEstimated / itemCount : 0).toFixed(2)}
                </div>
              </div>
            </div>

            <div>
              <div style={{
                padding: 'var(--space-lg)',
                backgroundColor: '#d1fae5',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.85rem', color: '#047857', marginBottom: 'var(--space-md)', textTransform: 'uppercase', fontWeight: '600' }}>
                  Ready to sync? Mark items as purchased.
                </div>
                <button className="btn btn-primary" style={{
                  width: '100%',
                  justifyContent: 'center',
                  backgroundColor: '#047857'
                }}>
                  ✓ PURCHASED — UPDATE INVENTORY
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Add New Item</h2>
            </div>

            <div className="form-group">
              <label className="form-label">Item Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Organic Kale"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={newItem.priority}
                  onChange={(e) => setNewItem({ ...newItem, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  className="form-input"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select
                  className="form-select"
                  value={newItem.unit}
                  onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                >
                  <option>units</option>
                  <option>kg</option>
                  <option>g</option>
                  <option>l</option>
                  <option>ml</option>
                  <option>oz</option>
                  <option>lb</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Estimated Cost</label>
              <input
                type="number"
                className="form-input"
                value={newItem.estimated}
                onChange={(e) => setNewItem({ ...newItem, estimated: parseFloat(e.target.value) || 0 })}
                step="0.01"
              />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)} style={{ flex: 1 }}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleAddItem} style={{ flex: 1 }}>
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}