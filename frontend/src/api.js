import axios from 'axios';

const API_URL = import.meta.env.VITE_APP_API_URL || 'http://localhost:8000/api';
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT || '30000');

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Refresh token on 401
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          localStorage.setItem('access_token', response.data.access);
          apiClient.defaults.headers.common.Authorization = `Bearer ${response.data.access}`;

          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// ==================== AUTHENTICATION ====================

export const authAPI = {
  register: (data) => apiClient.post('/auth/register/', data),
  login: (username, password) =>
    apiClient.post('/auth/token/', { username, password }),
  logout: (refreshToken) =>
    apiClient.post('/auth/logout/', { refresh: refreshToken }),
  refreshToken: (refreshToken) =>
    apiClient.post('/auth/token/refresh/', { refresh: refreshToken }),
  changePassword: (oldPassword, newPassword) =>
    apiClient.post('/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    }),
  requestPasswordReset: (email) =>
    apiClient.post('/auth/request-password-reset/', { email }),
  resetPassword: (token, uid, newPassword) =>
    apiClient.post('/auth/reset-password/', {
      token,
      uid,
      new_password: newPassword,
    }),
};

// ==================== INVENTORY ====================

export const inventoryAPI = {
  // List all items
  list: (filters = {}) => apiClient.get('/inventory/', { params: filters }),

  // Get item by ID
  get: (id) => apiClient.get(`/inventory/${id}/`),

  // Create item
  create: (data) => apiClient.post('/inventory/', data),

  // Update item
  update: (id, data) => apiClient.put(`/inventory/${id}/`, data),

  // Partial update
  patch: (id, data) => apiClient.patch(`/inventory/${id}/`, data),

  // Delete item
  delete: (id) => apiClient.delete(`/inventory/${id}/`),

  // Get statistics
  stats: () => apiClient.get('/inventory/stats/'),

  // Bulk update
  bulkUpdate: (items) => apiClient.post('/inventory/bulk_update/', { items }),

  // Mark as purchased
  markPurchased: (itemId) =>
    apiClient.post('/inventory/mark_purchased/', { item_id: itemId }),

  // Mark as expired
  markExpired: (itemId) =>
    apiClient.post('/inventory/mark_expired/', { item_id: itemId }),
};

// ==================== SHOPPING LISTS ====================

export const shoppingListAPI = {
  // List all shopping lists
  list: () => apiClient.get('/shopping-lists/'),

  // Get shopping list by ID
  get: (id) => apiClient.get(`/shopping-lists/${id}/`),

  // Create shopping list
  create: (data) => apiClient.post('/shopping-lists/', data),

  // Update shopping list
  update: (id, data) => apiClient.put(`/shopping-lists/${id}/`, data),

  // Delete shopping list
  delete: (id) => apiClient.delete(`/shopping-lists/${id}/`),

  // Add item to shopping list
  addItem: (listId, data) =>
    apiClient.post(`/shopping-lists/${listId}/add_item/`, data),

  // Remove item from shopping list
  removeItem: (listId, itemId) =>
    apiClient.post(`/shopping-lists/${listId}/remove_item/`, {
      item_id: itemId,
    }),

  // Sync to inventory
  syncToInventory: (listId, itemIds) =>
    apiClient.post(`/shopping-lists/${listId}/sync_to_inventory/`, {
      item_ids: itemIds,
    }),

  // Mark as completed
  complete: (listId) =>
    apiClient.post(`/shopping-lists/${listId}/complete/`),
};

// ==================== RECIPES ====================

export const recipeAPI = {
  // List all recipes
  list: (filters = {}) => apiClient.get('/recipes/', { params: filters }),

  // Get recipe by ID
  get: (id) => apiClient.get(`/recipes/${id}/`),

  // Get suggestions
  suggestions: () => apiClient.get('/recipes/suggestions/'),
};

// ==================== MEAL PLANS ====================

export const mealPlanAPI = {
  // List all meal plans
  list: () => apiClient.get('/meal-plans/'),

  // Get meal plan by ID
  get: (id) => apiClient.get(`/meal-plans/${id}/`),

  // Create meal plan
  create: (data) => apiClient.post('/meal-plans/', data),

  // Update meal plan
  update: (id, data) => apiClient.put(`/meal-plans/${id}/`, data),

  // Delete meal plan
  delete: (id) => apiClient.delete(`/meal-plans/${id}/`),

  // Add meal
  addMeal: (planId, data) =>
    apiClient.post(`/meal-plans/${planId}/add_meal/`, data),

  // Remove meal
  removeMeal: (planId, mealId) =>
    apiClient.post(`/meal-plans/${planId}/remove_meal/`, {
      meal_id: mealId,
    }),

  // Get nutrition summary
  nutritionSummary: (planId) =>
    apiClient.get(`/meal-plans/${planId}/nutrition_summary/`),

  // Generate shopping list
  generateShoppingList: (planId) =>
    apiClient.post(`/meal-plans/${planId}/generate_shopping_list/`),
};

// ==================== ACTIVITY LOG ====================

export const activityAPI = {
  // List all activities
  list: (filters = {}) => apiClient.get('/activity/', { params: filters }),

  // Get activity by ID
  get: (id) => apiClient.get(`/activity/${id}/`),
};

// ==================== DASHBOARD ====================

export const dashboardAPI = {
  // Get overview
  overview: () => apiClient.get('/dashboard/overview/'),
};

// ==================== USER & PREFERENCES ====================

export const userAPI = {
  // Get profile
  getProfile: () => apiClient.get('/users/profile/'),

  // Update profile
  updateProfile: (data) => apiClient.put('/users/profile/', data),

  // Get preferences
  getPreferences: () => apiClient.get('/users/preferences/'),

  // Update preferences
  updatePreferences: (data) => apiClient.put('/users/preferences/', data),
};

// ==================== ERROR HANDLING ====================

export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    const status = error.response.status;
    const data = error.response.data;

    switch (status) {
      case 400:
        return {
          message: data.detail || 'Bad Request',
          errors: data,
        };
      case 401:
        return {
          message: 'Unauthorized. Please log in again.',
          code: 'UNAUTHORIZED',
        };
      case 403:
        return {
          message: 'Forbidden. You do not have permission.',
          code: 'FORBIDDEN',
        };
      case 404:
        return {
          message: 'Resource not found.',
          code: 'NOT_FOUND',
        };
      case 500:
        return {
          message: 'Server error. Please try again later.',
          code: 'SERVER_ERROR',
        };
      default:
        return {
          message: data.detail || 'An error occurred',
          status,
        };
    }
  } else if (error.request) {
    // Request made but no response
    return {
      message: 'No response from server. Check your connection.',
      code: 'NO_RESPONSE',
    };
  } else {
    // Error in request setup
    return {
      message: error.message || 'An error occurred',
    };
  }
};

export default apiClient;