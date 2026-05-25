import React, { useState, useMemo } from 'react';
import '../styles/App.css';

export default function InventoryView({ inventory, onAdd, onDelete, onUpdate, loading }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All Categories');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Produce',
    quantity: 1,
    unit: 'units',
    expiry_date: '',
    status: 'fresh',
    location: 'fridge',
    price: 0
  });

  const categories = ['All Categories', 'Produce', 'Dairy & Eggs', 'Meat & Poultry', 'Bakery', 'Pantry', 'Beverages'];
  const statuses = ['All Status', 'Fresh', 'Expiring Soon', 'Low Stock'];

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'All Categories' || item.category === filterCategory;
      const matchesStatus = filterStatus === 'All Status' || item.status?.toLowerCase() === filterStatus.toLowerCase();
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [inventory, searchTerm, filterCategory, filterStatus]);

  const handleAddItem = () => {
    if (newItem.name && newItem.expiry_date) {
      onAdd(newItem);
      setNewItem({
        name: '',
        category: 'Produce',
        quantity: 1,
        unit: 'units',
        expiry_date: '',
        status: 'fresh',
        location: 'fridge',
        price: 0
      });
      setShowAddModal(false);
    }
  };

  const totalValue = filteredInventory.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
  const storageUsage = Math.min(100, (filteredInventory.length / 150) * 100);

  return (
    <div className="inventory-view">
      <div className="view-header">
        <div>
          <h1>Digital Greenhouse Inventory</h1>
          <p>Real-time tracking of 142 active grocery items.</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
          <button className="btn btn-secondary">📋 Bulk Edit</button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add Item</button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-label">Total Items</div>
          <div className="metric-value">{filteredInventory.length}</div>
          <div className="metric-subtitle">In current view</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Expiring Soon</div>
          <div className="metric-value" style={{ color: 'var(--color-expiring)' }}>
            {filteredInventory.filter(i => i.status === 'Expiring Soon').length}
          </div>
          <div className="metric-subtitle">Next 48 hours</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Low Stock</div>
          <div className="metric-value" style={{ color: 'var(--color-low-stock)' }}>
            {filteredInventory.filter(i => i.status === 'Low Stock').length}
          </div>
          <div className="metric-subtitle">Below threshold</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total Value</div>
          <div className="metric-value">${totalValue.toFixed(2)}</div>
          <div className="metric-subtitle">Inventory value</div>
        </div>
      </div>

      {/* Storage Capacity */}
      <div className="card" style={{ marginBottom: 'var(--space-2xl)' }}>
        <h3 className="card-title" style={{ marginBottom: 'var(--space-lg)' }}>Storage Capacity</h3>
        <div style={{
          height: '8px',
          backgroundColor: 'var(--color-bg-tertiary)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${storageUsage}%`,
            backgroundColor: storageUsage > 80 ? 'var(--color-danger)' : 'var(--color-primary)',
            transition: 'width var(--transition-normal)',
            borderRadius: 'var(--radius-lg)'
          }} />
        </div>
        <div style={{
          marginTop: 'var(--space-md)',
          fontSize: '0.85rem',
          color: 'var(--color-text-secondary)'
        }}>
          {storageUsage.toFixed(0)}% of Fridge Storage Used
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 'var(--space-2xl)', padding: 'var(--space-lg)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)' }}>
          <div className="form-group">
            <input
              type="text"
              className="form-input"
              placeholder="Search by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>
          <div className="form-group">
            <select
              className="form-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{ marginBottom: 0 }}
            >
              {categories.map(cat => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <select
              className="form-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{ marginBottom: 0 }}
            >
              {statuses.map(status => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: '8%' }}>
                <input type="checkbox" style={{ cursor: 'pointer' }} />
              </th>
              <th style={{ width: '25%' }}>Item Name</th>
              <th style={{ width: '15%' }}>Category</th>
              <th style={{ width: '12%' }}>Quantity</th>
              <th style={{ width: '15%' }}>Expiry Date</th>
              <th style={{ width: '12%' }}>Status</th>
              <th style={{ width: '17%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
                  <div className="loading-spinner">
                    <img 
                      src="https://i.gifer.com/ZZ5H.gif"
                      alt="Loading..." 
                      style={{ width: '50px', height: '50px', marginBottom: 'var(--space-md)' }} 
                    />
                    Syncing with Greenhouse...
                  </div>
                </td>
              </tr>
            ) : (
              <>
            {filteredInventory.length > 0 ? (
              filteredInventory.map(item => (
                <tr key={item.id}>
                  <td>
                    <input type="checkbox" style={{ cursor: 'pointer' }} />
                  </td>
                  <td style={{ fontWeight: '500' }}>{item.name}</td>
                  <td>{item.category}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                      <button 
                        className="btn-icon btn-secondary btn-small"
                        onClick={() => onUpdate(item.id, { quantity: Math.max(0, item.quantity - 1) })}
                      >
                        −
                      </button>
                      <span style={{ fontWeight: '600', minWidth: '30px', textAlign: 'center' }}>{item.quantity}</span>
                      <button 
                        className="btn-icon btn-secondary btn-small"
                        onClick={() => onUpdate(item.id, { quantity: item.quantity + 1 })}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.9rem' }}>{item.expiry_date || item.expiryDate}</td>
                  <td>
                    {(item.status?.toLowerCase() === 'fresh' || item.status === 'fresh') && <span className="badge badge-fresh">Fresh</span>}
                    {(item.status?.toLowerCase() === 'expiring soon' || item.status === 'expiring') && <span className="badge badge-expiring">Expiring Soon</span>}
                    {(item.status?.toLowerCase() === 'low stock' || item.status === 'low_stock') && <span className="badge badge-low-stock">Low Stock</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                      <button className="btn-icon btn-secondary btn-small" title="Edit">✏️</button>
                      <button
                        className="btn-icon btn-danger btn-small"
                        title="Delete"
                        onClick={() => onDelete(item.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--color-text-secondary)' }}>
                  No items found. Try adjusting your filters.
                </td>
              </tr>
            )}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 'var(--space-lg)', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
        Showing 1 - 10 of {filteredInventory.length} items
      </div>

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
                  {categories.filter(c => c !== 'All Categories').map(cat => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>
              </div>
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
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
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
                  <option>bunches</option>
                  <option>pack</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newItem.expiry_date}
                  onChange={(e) => setNewItem({ ...newItem, expiry_date: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
              <div className="form-group">
                <label className="form-label">Price</label>
                <input
                  type="number"
                  className="form-input"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <select
                  className="form-select"
                  value={newItem.location}
                  onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                >
                  <option value="fridge">Fridge</option>
                  <option value="pantry">Pantry</option>
                  <option value="freezer">Freezer</option>
                </select>
              </div>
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