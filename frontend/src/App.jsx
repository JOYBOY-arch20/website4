import React, { useState, useMemo, useEffect, useCallback } from 'react';
import axios from 'axios';
import { LayoutDashboard, Package, ShoppingCart, Utensils, Settings, Archive, LogOut, User, ChevronLeft, ChevronRight } from 'lucide-react';
import './styles/App.css';
import logo from './3046387-middle.png';
// Import the new SimpleDropdownMenu components
import {
  SimpleDropdownMenu,
  SimpleDropdownMenuTrigger,
  SimpleDropdownMenuContent,
  SimpleDropdownMenuItem,
  SimpleDropdownMenuSeparator,
  SimpleDropdownMenuLabel,
  SimpleDropdownMenuPage,
  SimpleDropdownMenuPageTrigger,
} from './components/SimpleDropdownMenu.jsx';
import './styles/SimpleDropdownMenu.css'; // Import the new dropdown CSS

import DashboardView from './components/DashboardView.jsx'; // Keep existing imports
import InventoryView from './components/InventoryView.jsx'; // Keep existing imports
import ShoppingListView from './components/ShoppingListView.jsx'; // Keep existing imports
import LoginPage from './components/LoginPage.jsx';
import MealPlansView from './components/MealPlanView.jsx'; // Keep existing imports

export default function FreshLogic() {
  const [activeView, setActiveView] = useState('dashboard');
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('accessToken'));
  const [shoppingList, setShoppingList] = useState([]); // Initialize as empty array
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [mealPlan, setMealPlan] = useState(null);

  const apiBaseUrl = useMemo(() => {
    const url = import.meta.env.VITE_APP_API_URL || '';
    return url.endsWith('/') ? url : `${url}/`;
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setError(null); // Clear any previous login errors
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setIsAuthenticated(false);
    setInventory([]); // Clear inventory on logout
    setShoppingList([]); // Clear shopping list on logout
    setMealPlan(null); // Clear meal plan on logout
    setError(null); // Clear any errors
    console.log('User logged out.');
  };

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const headers = getAuthHeaders();
      
      // Parallelize initial fetches to improve load time
      const [inventoryRes, shoppingRes, mealPlanRes] = await Promise.all([
        axios.get(`${apiBaseUrl}inventory/`, { headers }),
        axios.get(`${apiBaseUrl}shopping-items/`, { headers }),
        axios.get(`${apiBaseUrl}meal-plans/latest/`, { headers }).catch(err => {
          // 404 just means no plan exists, don't throw an error
          if (err.response?.status === 404) return { data: null };
          throw err;
        })
      ]);

      setInventory(Array.isArray(inventoryRes.data) ? inventoryRes.data : []);
      setShoppingList(Array.isArray(shoppingRes.data) ? shoppingRes.data : []);
      setMealPlan(mealPlanRes.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      if (err.response?.status === 401) {
        setError('Session expired or access denied. Please log in again.');
        handleLogout();
      } else {
        setError(`Connection error: ${err.response?.data?.detail || err.message}`);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, apiBaseUrl]);

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const metrics = useMemo(() => {
    const total = inventory.length;
    const expiringSoon = inventory.filter(item => item.status?.toLowerCase() === 'expiring soon' || item.status === 'expiring').length;
    const lowStock = inventory.filter(item => item.status?.toLowerCase() === 'low stock' || item.status === 'low_stock').length;
    const totalValue = inventory.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
    const healthScore = Math.max(30, 100 - (expiringSoon * 15) - (lowStock * 10));
    
    return { total, expiringSoon, lowStock, totalValue, healthScore };
  }, [inventory]);

  const addInventoryItem = async (item) => {
    console.log('Attempting to add item:', item);
    try {
      const response = await axios.post(`${apiBaseUrl}inventory/`, item, {
        headers: getAuthHeaders(),
      });
      console.log('Item added successfully:', response.data);
      // Assuming the backend returns the full item with ID, etc.
      // If not, you might need to re-fetch the inventory or construct the item.
      setInventory([...inventory, response.data]);
    } catch (err) {
      let message = err.message;
      if (err.response?.data) {
        message = typeof err.response.data === 'string' && err.response.data.includes('<svg')
          ? "Server returned an image/SVG instead of data. Check your API route."
          : JSON.stringify(err.response.data);
      }
      alert(`Error adding item: ${message}`);
      console.error('Error adding item:', err.response ? err.response.data : err.message);
    }
  };

  const deleteInventoryItem = async (id) => {
    console.log('Attempting to delete item with ID:', id);
    try {
      await axios.delete(`${apiBaseUrl}inventory/${id}/`, {
        headers: getAuthHeaders(),
      });
      console.log('Item deleted successfully:', id);
      setInventory(inventory.filter(item => item.id !== id));
    } catch (err) {
      alert('Could not delete item.');
    }
  };

  const updateInventoryItem = async (id, updates) => {
    console.log('Attempting to update item with ID:', id, 'with updates:', updates);
    try {
      const response = await axios.patch(`${apiBaseUrl}inventory/${id}/`, updates, {
        headers: getAuthHeaders(),
      });
      console.log('Item updated successfully:', response.data);
      setInventory(inventory.map(item => item.id === id ? response.data : item));
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const addShoppingItem = async (item) => {
    console.log('Attempting to add shopping item:', item);
    try {
      const response = await axios.post(`${apiBaseUrl}shopping-items/`, item, {
        headers: getAuthHeaders(),
      });
      console.log('Shopping item added successfully:', response.data);
      setShoppingList([...shoppingList, response.data]);
    } catch (err) {
      let message = err.message;
      if (err.response?.data) {
        message = typeof err.response.data === 'string' && err.response.data.includes('<svg')
          ? "Server returned an image/SVG instead of data. Check your API route."
          : JSON.stringify(err.response.data);
      }
      alert(`Error adding shopping item: ${message}`);
      console.error('Error adding shopping item:', err.response ? err.response.data : err.message);
    }
  };

  const deleteShoppingItem = async (id) => {
    console.log('Attempting to delete shopping item with ID:', id);
    try {
      await axios.delete(`${apiBaseUrl}shopping-items/${id}/`, {
        headers: getAuthHeaders(),
      });
      console.log('Shopping item deleted successfully:', id);
      setShoppingList(shoppingList.filter(item => item.id !== id));
    } catch (err) {
      alert('Could not delete shopping item.');
      console.error('Error deleting shopping item:', err.response ? err.response.data : err.message);
    }
  };

  return (
    !isAuthenticated ? (
      <LoginPage onLoginSuccess={handleLoginSuccess} />
    ) : (
    <div className={`freshlogic ${!sidebarOpen ? 'sidebar-collapsed' : ''}`}>
      <nav className={`sidebar ${!sidebarOpen ? 'collapsed' : ''}`}>
        <button 
          className="sidebar-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>

        <div className="logo-section">
          <div className="logo-text">
            <h1>
              
              FreshLogic
            </h1>
            <p>Digital Greenhouse</p>
          </div>
        </div>

        <div className="nav-menu">
          <button
            className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <span className="nav-icon"><LayoutDashboard size={20} /></span>
            <span>Dashboard</span>
          </button>
          <button
            className={`nav-item ${activeView === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveView('inventory')}
          >
            <span className="nav-icon"><Package size={20} /></span>
            <span>Inventory</span>
          </button>
          <button
            className={`nav-item ${activeView === 'shopping' ? 'active' : ''}`}
            onClick={() => setActiveView('shopping')}
          >
            <span className="nav-icon"><ShoppingCart size={20} /></span>
            <span>Market Run</span>
          </button>
          <button
            className={`nav-item ${activeView === 'meals' ? 'active' : ''}`}
            onClick={() => setActiveView('meals')}
          >
            <span className="nav-icon"><Utensils size={20} /></span>
            <span>Meal Plans</span>
          </button>
        </div>

        <div className="nav-footer">
          {error && (
            <div style={{ 
              padding: '10px', 
              margin: '10px', 
              background: '#fee2e2', 
              color: '#991b1b', 
              fontSize: '0.8rem', 
              borderRadius: '4px' 
            }}>{error}</div>
          )}
          
          <SimpleDropdownMenu>
            <SimpleDropdownMenuTrigger>
              <span className="nav-icon"><Settings size={20} /></span>
              <span>MENU</span>
            </SimpleDropdownMenuTrigger>
            <SimpleDropdownMenuContent side="top" align="start" sideOffset={12} className="min-w-[220px]">
              <SimpleDropdownMenuPage id="main">
                <SimpleDropdownMenuLabel>My Account</SimpleDropdownMenuLabel>
                <SimpleDropdownMenuItem onSelect={() => setActiveView('settings')}>
                  <User className="simple-dropdown-item-icon" />
                  <span>User Settings</span>
                </SimpleDropdownMenuItem>
                <SimpleDropdownMenuItem onSelect={handleLogout} className="text-red-500 focus:bg-red-50">
                  <LogOut className="simple-dropdown-item-icon" />
                  <span>Logout</span>
                </SimpleDropdownMenuItem>
              </SimpleDropdownMenuPage>
            </SimpleDropdownMenuContent>
          </SimpleDropdownMenu>
        </div>
      </nav>

      <main className="content">
        {activeView === 'dashboard' && (
          <DashboardView
            metrics={metrics}
            inventory={inventory} // Pass dynamic inventory
            shoppingList={shoppingList} // Pass dynamic shoppingList
          />
        )}
        {activeView === 'inventory' && (
          <InventoryView inventory={inventory} onAdd={addInventoryItem} onDelete={deleteInventoryItem} onUpdate={updateInventoryItem} loading={loading} />
        )}
        {activeView === 'shopping' && (
          <ShoppingListView
            shoppingList={shoppingList}
            onAdd={addShoppingItem}
            onDelete={deleteShoppingItem}
            totalValue={metrics.totalValue}
          />
        )}
        {activeView === 'meals' && (
          <MealPlansView mealPlan={mealPlan} inventory={inventory} />
        )}
        {activeView === 'settings' && (
          <div className="card" style={{ padding: 'var(--space-2xl)' }}>
            <h1 className="view-title">User Settings</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-md)' }}>
              Configure your Digital Greenhouse preferences, notification alerts, and profile details here.
            </p>
          </div>
        )}
      </main>
    </div>
    )
  );
}