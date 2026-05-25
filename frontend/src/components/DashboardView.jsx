import React, { useMemo } from 'react';
import '../styles/App.css';

export default function DashboardView({ metrics, inventory, shoppingList }) {
  const freshness = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, idx) => ({
      day,
      value: Math.floor(Math.random() * 100) + 50
    }));
  }, []);

  const recentActivity = [
    { action: 'Bulk restock completed', details: '24 items added to Main Pantry', time: '2h ago', type: 'success' },
    { action: 'Organic Milk expired', details: 'Item removed from Inventory', time: '5h ago', type: 'warning' },
    { action: 'Greek Yogurt low stock', details: 'Added to shopping list automatically', time: '1d ago', type: 'info' },
  ];

  const expiringSoonItems = inventory.filter(item => item.status === 'Expiring Soon').slice(0, 3);

  return (
    <div className="dashboard-view">
      <div className="view-header">
        <div>
          <h1>Greenhouse Summary</h1>
          <p>Your kitchen ecosystem is healthy. 4 items need attention.</p>
        </div>
        <button className="btn btn-primary">
          + Quick Add
        </button>
      </div>

      {/* Key Metrics */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-label">Total Items</div>
          <div className="metric-value">{metrics.total}</div>
          <div className="metric-subtitle">+12 from last week</div>
        </div>
        <div className="metric-card" style={{ '--card-accent': 'var(--color-expiring)' }}>
          <div className="metric-label">Expiring Soon</div>
          <div className="metric-value" style={{ color: 'var(--color-expiring)' }}>{metrics.expiringSoon}</div>
          <div className="metric-subtitle">Next 48 hours</div>
        </div>
        <div className="metric-card" style={{ '--card-accent': 'var(--color-low-stock)' }}>
          <div className="metric-label">Low Stock</div>
          <div className="metric-value" style={{ color: 'var(--color-low-stock)' }}>{metrics.lowStock}</div>
          <div className="metric-subtitle">Below threshold</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Inventory Value</div>
          <div className="metric-value">${metrics.totalValue.toFixed(2)}</div>
          <div className="metric-subtitle">Current stock cost</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
        {/* Health Score */}
        <div className="health-score-container">
          <div className="score-label">Health Score</div>
          <div className="score-circle">{metrics.healthScore}%</div>
          <div className="score-description">
            Your kitchen is well-organized. Keep expiring items top-of-mind.
          </div>
        </div>

        {/* Quick Stats */}
        <div className="card" style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
          <h3 className="card-title" style={{ color: 'white' }}>Smart Shopping</h3>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'rgba(255, 255, 255, 0.9)', marginBottom: 'var(--space-3)' }}>
            Based on your consumption patterns.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'white' }}>
              <img src="https://img.icons8.com/fluency/48/kale.png" alt="Kale" style={{ width: '24px', height: '24px' }} />
              <span style={{ fontSize: '0.9rem' }}>Fresh Kale</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'white' }}>
              <img src="https://img.icons8.com/fluency/48/strawberry.png" alt="Strawberries" style={{ width: '24px', height: '24px' }} />
              <span style={{ fontSize: '0.9rem' }}>Strawberries</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'white' }}>
              <img src="https://img.icons8.com/fluency/48/oats.png" alt="Oats" style={{ width: '24px', height: '24px' }} />
              <span style={{ fontSize: '0.9rem' }}>Rolled Oats</span>
            </div>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', marginTop: 'var(--space-3)', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.2)', color: 'white', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
            View Full List
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)', marginBottom: 'var(--space-8)' }}>
        {/* Freshness Overview */}
        <div className="chart-container">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <img 
                src="https://img.icons8.com/?size=48&id=4sKwscQU4h2T&format=png" 
                alt="Analytics" 
                style={{ 
                  width: '24px', 
                  height: '24px'
                }} 
              />
              Freshness Overview
            </h3>
            <select style={{ background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>All Time</option>
            </select>
          </div>
          <div className="bar-chart">
            {freshness.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1
                }}
              >
                <div
                  className="bar"
                  style={{
                    height: `${item.value}%`,
                    width: '100%'
                  }}
                />
                <div className="bar-label">{item.day}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Expiring Soon Alert */}
        <div className="card">
          <h3 className="card-title">Expiring Soon</h3>
          <div style={{ marginTop: 'var(--space-lg)' }}>
            {expiringSoonItems.length > 0 ? (
              expiringSoonItems.map((item) => (
                <div key={item.id} style={{
                  padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  marginBottom: 'var(--space-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', color: 'var(--color-expiring)', marginBottom: '2px' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                      Expires {item.expiryDate}
                    </div>
                  </div>
                  <span className="badge badge-expiring">EXPIRING</span>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--color-text-secondary)', textAlign: 'center', padding: 'var(--space-lg)' }}>
                No items expiring soon! ✨
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 'var(--space-lg)' }}>Recent Activity</h3>
        <div>
          {recentActivity.map((activity, idx) => (
            <div key={idx} style={{
              padding: 'var(--space-lg)',
              borderBottom: idx !== recentActivity.length - 1 ? '1px solid var(--color-border-light)' : 'none',
              display: 'flex',
              gap: 'var(--space-lg)',
              alignItems: 'flex-start'
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: activity.type === 'success' ? 'var(--color-primary-100)' : activity.type === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 'var(--color-bg-tertiary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {activity.type === 'success' ? '✓' : activity.type === 'warning' ? '!' : 'ℹ'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', marginBottom: '2px' }}>
                  {activity.action}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                  {activity.details}
                </div>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', whiteSpace: 'nowrap' }}>
                {activity.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}