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

---

## 📁 Project Structure

```
freshlogic/
├── frontend/                    # React Frontend
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   ├── styles/              # Global stylesheets
│   │   ├── App.jsx              # Main app component
│   │   ├── index.jsx            # Entry point
│   │   └── api.js               # API client configuration
│   └── package.json
│
├── backend/                     # Django REST API
│   ├── freshlogic/
│   │   ├── auth/                # Authentication endpoints
│   │   ├── apps/                # App models and serializers
│   │   ├── settings.py          # Django configuration
│   │   ├── urls.py              # URL routing
│   │   └── views.py             # API views
│   ├── requirements.txt
│   └── manage.py
│
├── docker/                      # Docker configuration
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── docker-compose.yml
│
└── docs/                        # Documentation
    ├── README.md
    ├── API.md
    └── .env.example
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Python 3.11+
- Docker & Docker Compose (optional)

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

---

## 📖 API Documentation

See [API.md](docs/API.md) for complete endpoint documentation.

---

## 🔧 Environment Configuration

Copy `.env.example` to `.env` and update with your settings:

```bash
cp docs/.env.example .env
```

---

## 📝 License

MIT - See LICENSE file for details