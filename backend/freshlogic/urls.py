from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    InventoryItemViewSet, APIRootView, ShoppingListViewSet, 
    ShoppingItemViewSet, MealPlanViewSet, MealDayViewSet, RecipeViewSet
)
from .auth.views import (
    RegisterView, LogoutView, UserProfileView, 
    UserPreferencesView, ChangePasswordView
)

# ==================== ROUTERS ====================

router = DefaultRouter()
router.register(r'inventory', InventoryItemViewSet, basename='inventory') # For inventory items
router.register(r'shopping-lists', ShoppingListViewSet, basename='shopping-list') # For managing shopping lists themselves
router.register(r'shopping-items', ShoppingItemViewSet, basename='shopping-item') # For managing items within a list
router.register(r'meal-plans', MealPlanViewSet, basename='meal-plan')
router.register(r'meal-days', MealDayViewSet, basename='meal-day')
router.register(r'recipes', RecipeViewSet, basename='recipe')

# ==================== URL PATTERNS ====================

urlpatterns = [
    # Root URL
    path('', APIRootView.as_view(), name='api-root'),

    # API Routes
    path('api/', include(router.urls)),
    
    # Authentication
    path('api/auth/register/', RegisterView.as_view(), name='register'),
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/logout/', LogoutView.as_view(), name='logout'),
    path('api/auth/change-password/', ChangePasswordView.as_view(), name='change_password'),
    
    # User Profile & Preferences
    path('api/users/profile/', UserProfileView.as_view(), name='user_profile'),
    path('api/users/preferences/', UserPreferencesView.as_view(), name='user_preferences'),
    
    # Admin
    path('admin/', admin.site.urls),
]