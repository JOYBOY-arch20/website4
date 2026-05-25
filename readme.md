# FreshLogic - Digital Greenhouse
## A Modern Grocery Management Platform

![FreshLogic](https://img.shields.io/badge/React-18+-61dafb?style=flat-square) ![Status](https://img.shields.io/badge/Status-Production%20Ready-green?style=flat-square)

---

## 📋 Project Overview

**FreshLogic** is a sophisticated, web-based grocery management application designed to minimize food waste, optimize shopping habits, and streamline meal planning. By providing real-time inventory tracking, intelligent suggestions, and integrated meal planning, FreshLogic transforms your kitchen into a high-efficiency "digital greenhouse."

### Key Tagline
*"Your kitchen ecosystem, perfectly balanced."*

---

## 🎯 Core Features

### 1. **Greenhouse Dashboard** (Command Center)
- **Health Score**: Visual indicator (0-100%) of inventory management efficiency
- **Key Metrics**: Total items, expiring soon count, low stock alerts, inventory value
- **Freshness Overview**: Weekly consumption visualization with bar charts
- **Smart Shopping**: AI-powered recommendations based on consumption patterns
- **Recent Activity**: Audit log of all inventory changes with timestamps
- **Expiring Soon Alerts**: Prominent alerts for items nearing expiration

### 2. **Inventory Management**
- **Centralized Database**: Searchable, filterable list of all grocery items
- **Status Tracking**: Real-time indicators (Fresh, Expiring Soon, Low Stock, Critical)
- **Quantity Controls**: Quick +/- buttons for rapid updates without modal friction
- **Detailed Item Data**: Category, expiry date, unit measurements, price tracking
- **Bulk Actions**: Multi-select for simultaneous edits and deletions
- **Storage Capacity**: Visual progress bar showing fridge/pantry usage
- **Advanced Filters**: Search by name, category, status, or custom tags

### 3. **Market Run** (Smart Shopping List)
- **Smart Categorization**: Automatic grouping by store sections (Produce, Dairy, Meat, etc.)
- **Real-time Cost Estimation**: Running total of estimated trip cost with per-item pricing
- **Inventory Sync**: "Add from Inventory" feature to restock low-stock items automatically
- **Priority Levels**: High/Normal/Low priority visual indicators for organized shopping
- **Delivery Integration**: One-click push to food delivery platforms
- **Category Summaries**: Per-category pricing and item counts for better planning

### 4. **Meal Plans & Recipes**
- **Weekly Planner**: Interactive grid-based schedule (Mon-Sun) with drag-and-drop meals
- **Smart Suggestions**: Recipes flagged with "100% In Stock" indicators
- **Ingredient Tracking**: Real-time checks against current inventory
- **Nutrition Snapshot**: Daily macros (Protein, Carbs, Fats) with visual progress bars
- **Recipe Database**: 500+ recipes with difficulty, prep time, and calorie info
- **Seasonal Focus**: AI recommendations based on current produce season
- **Add to Shopping List**: One-click ingredient aggregation for missing items

---

## 🎨 Design System

### Color Palette
| Token | Color | Hex | Usage |
|-------|-------|-----|-------|
| Primary | Forest Green | `#16a34a` | Buttons, Links, Primary Actions |
| Primary Dark | Deep Green | `#15803d` | Hover States, Gradients |
| Primary Light | Mint | `#86efac` | Backgrounds, Accents |
| Primary Pale | Pale Green | `#f0fdf4` | Card Backgrounds |
| Success | Emerald | `#10b981` | Positive Actions |
| Warning | Amber | `#f59e0b` | Alerts, Warnings |
| Critical | Red | `#ef4444` | Errors, Critical Alerts |
| Info | Blue | `#3b82f6` | Information, Secondary Actions |

### Typography
- **Display Font**: Plus Jakarta Sans (Bold, 600-700 weight)
- **Body Font**: Plus Jakarta Sans (Regular, 400-500 weight)
- **Monospace**: Monaco, Menlo (For data/code)

### Spacing Scale
```
--space-xs: 4px
--space-sm: 8px
--space-md: 12px
--space-lg: 16px
--space-xl: 24px
--space-2xl: 32px
```

### Border Radius (Soft Edges)
```
--radius-sm: 4px
--radius-md: 8px
--radius-lg: 12px
--radius-xl: 16px
--radius-2xl: 20px
```

---

## 📁 Project Structure

```
freshlogic/
├── FreshLogic.jsx              # Main App Component
├── FreshLogic.css              # Global Styles & Design System
├── index.jsx                   # React Entry Point
│
├── views/
│   ├── DashboardView.jsx       # Command Center
│   ├── InventoryView.jsx       # Inventory Management
│   ├── ShoppingListView.jsx    # Market Run
│   └── MealPlansView.jsx       # Meal Plans & Recipes
│
└── (Backend - Django)
    ├── api/
    │   ├── models.py           # Inventory, ShoppingList, MealPlan models
    │   ├── views.py            # REST endpoints
    │   ├── serializers.py      # Data serialization
    │   └── urls.py             # Route definitions
    │
    ├── settings.py             # Django configuration
    ├── wsgi.py                 # WSGI application
    └── manage.py               # Management commands
```

---

## 🚀 Tech Stack

### Frontend
- **Framework**: React 18+ (Functional Components + Hooks)
- **State Management**: React Hooks (useState, useMemo, useEffect)
- **Styling**: Vanilla CSS with CSS Variables (Design Tokens)
- **UI Patterns**: Card-based layouts, Modal overlays, Data tables
- **Animations**: CSS transitions, Keyframe animations

### Backend (Django)
- **Framework**: Django 4.2+
- **Database**: PostgreSQL (Recommended) / SQLite (Development)
- **API**: Django REST Framework
- **Authentication**: JWT Tokens (django-rest-framework-simplejwt)
- **Real-time**: Django Channels (Optional, for live inventory updates)

### DevOps & Deployment
- **Version Control**: Git
- **Package Management**: npm (Frontend), pip (Backend)
- **Container**: Docker & Docker Compose
- **Environment**: AWS, Vercel, or Railway

---

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- Python 3.9+ and pip
- PostgreSQL 13+ (or SQLite for development)
- Git

### Frontend Setup

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/freshlogic.git
cd freshlogic/frontend

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env.local

# 4. Configure API endpoint
# In .env.local, set:
# REACT_APP_API_URL=http://localhost:8000/api

# 5. Start development server
npm start
# Opens at http://localhost:3000
```

### Backend Setup

```bash
# 1. Navigate to backend directory
cd ../backend

# 2. Create virtual environment
python -m venv venv

# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create environment file
cp .env.example .env

# 5. Configure database (in .env):
# DATABASE_URL=postgresql://user:password@localhost/freshlogic

# 6. Run migrations
python manage.py migrate

# 7. Create superuser
python manage.py createsuperuser

# 8. Start development server
python manage.py runserver
# Runs at http://localhost:8000
```

---

## 🔗 API Endpoints (Django)

### Inventory Management
```
GET    /api/inventory/              # List all items
POST   /api/inventory/              # Create new item
GET    /api/inventory/<id>/         # Retrieve specific item
PUT    /api/inventory/<id>/         # Update item
DELETE /api/inventory/<id>/         # Delete item
GET    /api/inventory/stats/        # Get dashboard metrics
```

### Shopping Lists
```
GET    /api/shopping-lists/         # List all shopping lists
POST   /api/shopping-lists/         # Create new list
GET    /api/shopping-lists/<id>/    # Retrieve specific list
PUT    /api/shopping-lists/<id>/    # Update list
DELETE /api/shopping-lists/<id>/    # Delete list
POST   /api/shopping-lists/sync/    # Sync purchased items to inventory
```

### Meal Plans
```
GET    /api/meal-plans/             # List all meal plans
POST   /api/meal-plans/             # Create new plan
GET    /api/meal-plans/<id>/        # Retrieve specific plan
PUT    /api/meal-plans/<id>/        # Update plan
GET    /api/recipes/                # List available recipes
POST   /api/recipes/suggestions/    # Get AI recommendations
```

### User Management
```
POST   /api/auth/register/          # User registration
POST   /api/auth/login/             # User login (JWT)
POST   /api/auth/refresh/           # Refresh JWT token
POST   /api/auth/logout/            # User logout
GET    /api/users/profile/          # Get user profile
PUT    /api/users/profile/          # Update profile
```

---

## 🎮 Usage Guide

### Dashboard
1. **View Health Score**: Monitor your kitchen efficiency at a glance
2. **Check Expiring Items**: See alerts for items nearing expiration
3. **Quick Add**: Fast-track adding frequent items
4. **Review Activity**: Track recent inventory changes

### Inventory Management
1. **Add Items**: Click "+ Add Item" and fill in details
2. **Update Quantities**: Use +/- buttons for quick adjustments
3. **Filter & Search**: Find items by name, category, or status
4. **Bulk Actions**: Select multiple items for batch edits
5. **Track Value**: Monitor total inventory value in real-time

### Market Run (Shopping)
1. **Add Items**: Create a new shopping list
2. **View by Category**: Items grouped for efficient store navigation
3. **See Estimated Cost**: Real-time total calculation
4. **Prioritize**: Mark items as High/Normal/Low priority
5. **Sync After Shopping**: Mark items as purchased to update inventory

### Meal Planning
1. **View Weekly Plan**: See meals for each day
2. **Select Day**: Click on a day to view/edit meals
3. **Check Recipes**: Browse suggested recipes with "In Stock" indicators
4. **Add Ingredients**: Auto-generate shopping list from recipes
5. **Track Nutrition**: Monitor daily macro targets

---

## 🔄 Data Flow

```
User Action (Add Item)
        ↓
React Component Updates State
        ↓
Form Submit → API Request (POST)
        ↓
Django View Validates Data
        ↓
Save to Database (PostgreSQL)
        ↓
Return JSON Response
        ↓
React Updates UI & Cache
        ↓
Dashboard Reflects Changes
```

---

## 🎨 UI/UX Highlights

### Design Philosophy
- **Clean & Organic**: Soft edges, generous whitespace, natural color palette
- **Growth-Forward**: Visual metaphors of plants, freshness, and abundance
- **Intuitive Navigation**: Sidebar persistent across all views
- **Micro-interactions**: Smooth transitions, hover states, loading indicators
- **Accessibility**: WCAG 2.1 AA compliant, semantic HTML, keyboard navigation

### Notable Components
1. **Health Score Circle**: Conic gradient visualization
2. **Freshness Bar Chart**: Weekly consumption patterns
3. **Status Badges**: Color-coded item states
4. **Modal Overlays**: Backdrop blur for focused interactions
5. **Metric Cards**: Elevated shadows with hover lift effect
6. **Progress Bars**: Storage capacity and nutrition tracking

---

## 🧪 Testing

### Frontend Testing
```bash
# Run tests
npm test

# Generate coverage report
npm run test:coverage

# E2E testing (Cypress)
npm run cypress:open
```

### Backend Testing
```bash
# Run tests
python manage.py test

# Generate coverage report
coverage run --source='.' manage.py test
coverage report
```

---

## 📊 Future Roadmap

### Phase 2 (v1.1)
- [ ] Mobile companion app (React Native)
- [ ] Barcode scanning for quick item entry
- [ ] Family/household sharing with role-based access
- [ ] Push notifications for expiring items
- [ ] Dark mode theme

### Phase 3 (v2.0)
- [ ] AI recipe generator based on leftover ingredients
- [ ] Price tracking across local grocery retailers
- [ ] Integration with grocery delivery APIs (Instacart, Amazon Fresh)
- [ ] Nutritionist consultation features
- [ ] Waste reduction gamification

### Phase 4 (v3.0)
- [ ] Computer vision for automatic item recognition
- [ ] Smart fridge integration (IoT sensors)
- [ ] Subscription service with premium recipes
- [ ] Community recipe sharing marketplace

---

## 🛠️ Development Guidelines

### Code Style
- **React**: Functional components, hooks, composition over inheritance
- **CSS**: BEM naming for classes, CSS variables for theming
- **Python**: PEP 8, type hints, docstrings for functions

### Commit Convention
```
feat: Add new feature
fix: Fix a bug
docs: Update documentation
style: Format code
refactor: Restructure without changing behavior
test: Add or update tests
chore: Update dependencies
```

### Branch Strategy
- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: Feature branches
- `bugfix/*`: Bug fix branches

---

## 🔐 Security

### Authentication
- JWT tokens with 24-hour expiration
- Refresh tokens stored in httpOnly cookies
- CORS enabled only for trusted domains

### Data Protection
- Password hashing with bcrypt
- SQL injection prevention via ORM
- CSRF protection on all forms
- Input validation on frontend and backend

### Environment Variables
```
DEBUG=False
SECRET_KEY=<generate-strong-key>
DATABASE_URL=postgresql://...
JWT_SECRET=<generate-jwt-secret>
ALLOWED_HOSTS=yourdomain.com
```

---

## 📱 Responsive Design

FreshLogic is optimized for:
- **Desktop**: 1920px+ (Full feature set)
- **Tablet**: 768px - 1024px (Optimized layout)
- **Mobile**: 375px - 767px (Simplified sidebar, touch-friendly)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/YourFeature`)
3. Commit your changes (`git commit -m 'Add YourFeature'`)
4. Push to the branch (`git push origin feature/YourFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📧 Support & Contact

- **Email**: support@freshlogic.com
- **Issues**: [GitHub Issues](https://github.com/yourusername/freshlogic/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/freshlogic/discussions)

---

## 🌟 Acknowledgments

- Inspired by smart home management systems
- Design influenced by modern fintech applications
- Built with ❤️ for sustainable living

---

**FreshLogic v1.0** - *Manage your kitchen, minimize waste, maximize freshness.*