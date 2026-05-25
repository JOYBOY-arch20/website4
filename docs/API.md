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
Authorization: Bearer {access_token}

Query Parameters:
- category: Filter by category
- status: Filter by status (fresh, expiring_soon, low_stock, expired)
- search: Search by name or category
- ordering: Order by field (created_at, expiry_date, name)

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
      "quantity": 2,
      "unit": "bunches",
      "expiryDate": "2024-10-24",
      "status": "fresh",
      "price": "4.98",
      "location": "fridge",
      "notes": "Keep cool",
      "created_at": "2024-10-20T10:30:00Z",
      "updated_at": "2024-10-20T10:30:00Z"
    }
  ]
}
```

### Get Inventory Statistics
```
GET /inventory/stats/
Authorization: Bearer {access_token}

Response 200:
{
  "total_items": 142,
  "expiring_soon_count": 4,
  "low_stock_count": 8,
  "total_value": 245.67,
  "health_score": 78,
  "items_by_category": {
    "Produce": 45,
    "Dairy & Eggs": 23,
    "Meat & Poultry": 15,
    "Bakery": 12,
    "Pantry": 30,
    "Beverages": 17
  }
}
```

### Create Inventory Item
```
POST /inventory/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "name": "Organic Milk",
  "category": "dairy",
  "quantity": 1,
  "unit": "liters",
  "expiryDate": "2024-10-28",
  "status": "fresh",
  "price": "5.50",
  "location": "fridge",
  "notes": "Whole milk, organic"
}

Response 201:
{
  "id": 143,
  "name": "Organic Milk",
  "category": "dairy",
  "quantity": 1,
  "unit": "liters",
  "expiryDate": "2024-10-28",
  "status": "fresh",
  "price": "5.50",
  "location": "fridge",
  "notes": "Whole milk, organic",
  "created_at": "2024-10-20T11:45:00Z",
  "updated_at": "2024-10-20T11:45:00Z"
}
```

### Update Inventory Item
```
PUT /inventory/{id}/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "quantity": 0.5,
  "status": "expiring_soon"
}

Response 200:
{
  "id": 143,
  "name": "Organic Milk",
  "quantity": 0.5,
  "status": "expiring_soon",
  ...
}
```

### Delete Inventory Item
```
DELETE /inventory/{id}/
Authorization: Bearer {access_token}

Response 204: No Content
```

---

## 🛒 Shopping Lists

### List Shopping Lists
```
GET /shopping-lists/
Authorization: Bearer {access_token}

Response 200:
[
  {
    "id": 1,
    "name": "Weekly Groceries",
    "created_at": "2024-10-20T10:00:00Z",
    "completed_at": null,
    "items": [...]
  }
]
```

### Create Shopping List
```
POST /shopping-lists/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "name": "Weekly Groceries"
}

Response 201:
{
  "id": 1,
  "name": "Weekly Groceries",
  "created_at": "2024-10-20T10:00:00Z",
  "completed_at": null,
  "items": []
}
```

---

## 🍽️ Meal Plans

### Get Meal Plans
```
GET /meal-plans/
Authorization: Bearer {access_token}

Response 200:
[
  {
    "id": 1,
    "week_starting": "2024-10-21",
    "meals": [
      {
        "id": 1,
        "day": "MON",
        "meal_type": "breakfast",
        "recipe": 5
      }
    ],
    "created_at": "2024-10-20T10:00:00Z",
    "updated_at": "2024-10-20T10:00:00Z"
  }
]
```

---

## 👤 User Profile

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
  "date_joined": "2024-10-20T10:00:00Z"
}
```

### Update User Profile
```
PUT /users/profile/
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "first_name": "Jonathan",
  "last_name": "Smith",
  "email": "jonathan@example.com"
}

Response 200:
{
  "id": 1,
  "username": "john_doe",
  "email": "jonathan@example.com",
  "first_name": "Jonathan",
  "last_name": "Smith",
  "date_joined": "2024-10-20T10:00:00Z"
}
```

---

## ⚡ Error Handling

All errors follow this format:

```json
{
  "detail": "Error message",
  "status": 400
}
```

### Common Status Codes
- `200`: Success
- `201`: Created
- `204`: No Content
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

---

For more information, visit the full documentation.