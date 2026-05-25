# FreshLogic API Reference

## Base URL
```
http://localhost:8000/api
```

## Authentication
All endpoints (except `/auth/register/` and `/auth/token/`) require JWT token in header:
```
Authorization: Bearer {access_token}
```

---

## 🔐 Authentication Endpoints

### Register User
```
POST /auth/register/
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password": "secure_password_123",
  "password2": "secure_password_123"
}

Response 201:
{
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe"
  },
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "message": "User registered successfully"
}
```

### Login (Get Tokens)
```
POST /auth/token/
Content-Type: application/json

{
  "username": "john_doe",
  "password": "secure_password_123"
}

Response 200:
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Refresh Access Token
```
POST /auth/token/refresh/
Content-Type: application/json

{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}

Response 200:
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Logout
```
POST /auth/logout/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}

Response 200:
{
  "message": "Logout successful"
}
```

---

## 📦 Inventory Management

### List Inventory Items
```
GET /inventory/
Query Parameters:
  - category: produce, dairy_eggs, meat_poultry, bakery, pantry, beverages
  - status: fresh, expiring_soon, low_stock, critical, expired
  - location: fridge, freezer, pantry, counter
  - search: search by name or category
  - ordering: created_at, expiry_date, name
  - page: pagination page number

Response 200:
{
  "count": 142,
  "next": "http://localhost:8000/api/inventory/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Organic Kale",
      "category": "produce",
      "quantity": 2.0,
      "unit": "bunches",
      "expiry_date": "2024-10-24",
      "status": "fresh",
      "price": "4.98",
      "location": "fridge",
      "is_expiring_soon": false,
      "is_expired": false,
      "days_until_expiry": 19,
      "created_at": "2024-10-05T10:00:00Z",
      "updated_at": "2024-10-05T10:00:00Z"
    }
  ]
}
```

### Get Single Item
```
GET /inventory/{id}/

Response 200:
{
  "id": 1,
  "name": "Organic Kale",
  ...
}
```

### Create Inventory Item
```
POST /inventory/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "name": "Organic Kale",
  "category": "produce",
  "quantity": 2.0,
  "unit": "bunches",
  "expiry_date": "2024-10-24",
  "price": 4.98,
  "location": "fridge",
  "notes": "From farmer's market"
}

Response 201:
{
  "id": 1,
  "name": "Organic Kale",
  ...
}
```

### Update Item
```
PUT /inventory/{id}/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "quantity": 1.5,
  "status": "fresh"
}

Response 200:
{
  "id": 1,
  ...
}
```

### Delete Item
```
DELETE /inventory/{id}/
Authorization: Bearer {access_token}

Response 204: No Content
```

### Get Inventory Statistics
```
GET /inventory/stats/
Authorization: Bearer {access_token}

Response 200:
{
  "total_items": 142,
  "expiring_soon_count": 8,
  "low_stock_count": 3,
  "total_value": 428.50,
  "health_score": 94,
  "items_by_category": {
    "Produce": 45,
    "Dairy & Eggs": 28,
    "Meat & Poultry": 15,
    "Bakery": 12,
    "Pantry": 42
  }
}
```

### Mark Item as Purchased
```
POST /inventory/mark_purchased/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "item_id": 1
}

Response 200:
{
  "id": 1,
  ...
}
```

### Bulk Update Items
```
POST /inventory/bulk_update/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "items": [
    {"id": 1, "quantity": 1.5},
    {"id": 2, "status": "expiring_soon"}
  ]
}

Response 200:
[
  {"id": 1, ...},
  {"id": 2, ...}
]
```

---

## 🛒 Shopping Lists

### List Shopping Lists
```
GET /shopping-lists/
Authorization: Bearer {access_token}

Response 200:
{
  "count": 5,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Market Run",
      "items": [
        {
          "id": 1,
          "name": "Avocados",
          "category": "Produce",
          "quantity": 3.0,
          "unit": "units",
          "estimated_price": 2.50,
          "priority": "high",
          "is_purchased": false
        }
      ],
      "total_estimated_cost": "42.85",
      "total_items": 8,
      "purchased_items_count": 0,
      "created_at": "2024-10-05T10:00:00Z"
    }
  ]
}
```

### Create Shopping List
```
POST /shopping-lists/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "name": "Weekly Market Run"
}

Response 201:
{
  "id": 1,
  "name": "Weekly Market Run",
  "items": [],
  "total_estimated_cost": "0.00",
  "total_items": 0,
  "purchased_items_count": 0,
  "created_at": "2024-10-05T10:00:00Z"
}
```

### Add Item to Shopping List
```
POST /shopping-lists/{id}/add_item/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "name": "Avocados",
  "category": "Produce",
  "quantity": 3.0,
  "unit": "units",
  "estimated_price": 2.50,
  "priority": "high"
}

Response 201:
{
  "id": 1,
  "name": "Avocados",
  "category": "Produce",
  "quantity": 3.0,
  "unit": "units",
  "estimated_price": 2.50,
  "priority": "high",
  "is_purchased": false
}
```

### Remove Item from Shopping List
```
POST /shopping-lists/{id}/remove_item/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "item_id": 1
}

Response 204: No Content
```

### Sync Shopping List to Inventory
```
POST /shopping-lists/{id}/sync_to_inventory/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "item_ids": [1, 2, 3]
}

Response 200:
[
  {
    "id": 10,
    "name": "Avocados",
    ...
  }
]
```

### Mark Shopping List as Completed
```
POST /shopping-lists/{id}/complete/
Authorization: Bearer {access_token}

Response 200:
{
  "id": 1,
  "name": "Market Run",
  "completed_at": "2024-10-05T10:30:00Z"
}
```

---

## 🍽️ Meal Plans

### List Meal Plans
```
GET /meal-plans/
Authorization: Bearer {access_token}

Response 200:
{
  "count": 3,
  "results": [
    {
      "id": 1,
      "name": "Weekly Meal Plan",
      "week_starting": "2024-10-01",
      "meals": [
        {
          "id": 1,
          "day": "MON",
          "meal_type": "breakfast",
          "recipe": 5,
          "recipe_name": "Avocado Toast",
          "custom_meal_name": null,
          "notes": ""
        }
      ],
      "total_calories": 10500,
      "created_at": "2024-10-01T10:00:00Z"
    }
  ]
}
```

### Create Meal Plan
```
POST /meal-plans/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "name": "Weekly Meal Plan",
  "week_starting": "2024-10-07"
}

Response 201:
{
  "id": 1,
  "name": "Weekly Meal Plan",
  "week_starting": "2024-10-07",
  "meals": [],
  "total_calories": 0,
  "created_at": "2024-10-05T10:00:00Z"
}
```

### Add Meal to Plan
```
POST /meal-plans/{id}/add_meal/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "day": "MON",
  "meal_type": "breakfast",
  "recipe": 5,
  "notes": "Add extra avocado"
}

Response 201:
{
  "id": 1,
  "day": "MON",
  "meal_type": "breakfast",
  "recipe": 5,
  "recipe_name": "Avocado Toast",
  "notes": "Add extra avocado"
}
```

### Get Nutrition Summary
```
GET /meal-plans/{id}/nutrition_summary/
Authorization: Bearer {access_token}

Response 200:
{
  "total_calories": 10500,
  "total_protein": 280.5,
  "total_carbs": 1050.0,
  "total_fats": 350.0,
  "average_daily_calories": 1500.0
}
```

### Generate Shopping List from Meal Plan
```
POST /meal-plans/{id}/generate_shopping_list/
Authorization: Bearer {access_token}

Response 201:
{
  "id": 5,
  "name": "Shopping List for Weekly Meal Plan",
  "items": [...],
  "total_estimated_cost": "95.50",
  "created_at": "2024-10-05T10:00:00Z"
}
```

---

## 🥘 Recipes

### List Recipes
```
GET /recipes/
Query Parameters:
  - search: search by name, description, tags
  - ordering: name, prep_time_minutes, difficulty
  - page: pagination

Response 200:
{
  "count": 500,
  "results": [
    {
      "id": 1,
      "name": "Avocado Toast",
      "description": "Creamy avocado on toasted bread",
      "prep_time_minutes": 5,
      "servings": 2,
      "difficulty": "easy",
      "calories": 250,
      "protein_grams": 8.5,
      "carbs_grams": 30.0,
      "fats_grams": 12.5,
      "ingredients": [
        {
          "id": 1,
          "ingredient_name": "Avocado",
          "quantity": 1.0,
          "unit": "units"
        }
      ],
      "in_stock_count": 1
    }
  ]
}
```

### Get Recipe Suggestions
```
GET /recipes/suggestions/
Authorization: Bearer {access_token}

Response 200:
[
  {
    "id": 5,
    "name": "Super-Green Power Bowl",
    "description": "Vibrant salad with fresh greens...",
    ...
  }
]
```

---

## 👤 User Management

### Get User Profile
```
GET /users/profile/
Authorization: Bearer {access_token}

Response 200:
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "date_joined": "2024-10-05T10:00:00Z"
}
```

### Update Profile
```
PUT /users/profile/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "first_name": "Jonathan"
}

Response 200:
{
  "id": 1,
  "username": "john_doe",
  "email": "john.doe@example.com",
  ...
}
```

### Get User Preferences
```
GET /users/preferences/
Authorization: Bearer {access_token}

Response 200:
{
  "theme": "light",
  "notifications_enabled": true,
  "expiry_alert_days": 2,
  "low_stock_threshold": 1,
  "preferred_currency": "USD",
  "preferred_units": "metric",
  "dietary_restrictions": "vegetarian"
}
```

### Update Preferences
```
PUT /users/preferences/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "theme": "dark",
  "expiry_alert_days": 3
}

Response 200:
{
  "theme": "dark",
  "notifications_enabled": true,
  "expiry_alert_days": 3,
  ...
}
```

---

## 📊 Dashboard

### Get Dashboard Overview
```
GET /dashboard/overview/
Authorization: Bearer {access_token}

Response 200:
{
  "inventory": {
    "total_items": 142,
    "expiring_soon": 8,
    "low_stock": 3,
    "total_value": 428.50,
    "health_score": 94
  },
  "shopping": {
    "pending_lists": 2,
    "pending_value": 85.50
  },
  "recent_activity": [...],
  "upcoming_meals": [...]
}
```

---

## ✅ Activity Log

### List Activity
```
GET /activity/
Authorization: Bearer {access_token}
Query Parameters:
  - page: pagination
  - ordering: created_at

Response 200:
{
  "count": 150,
  "results": [
    {
      "id": 1,
      "action": "add",
      "item_name": "Organic Kale",
      "details": "Added 2 bunches of Organic Kale",
      "created_at": "2024-10-05T10:00:00Z"
    }
  ]
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Invalid request data",
  "errors": {
    "field_name": ["Error message"]
  }
}
```

### 401 Unauthorized
```json
{
  "detail": "Authentication credentials were not provided."
}
```

### 404 Not Found
```json
{
  "detail": "Not found."
}
```

### 500 Server Error
```json
{
  "detail": "Internal server error"
}
```