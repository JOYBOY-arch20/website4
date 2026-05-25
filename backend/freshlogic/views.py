from rest_framework import viewsets, status, views
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Sum, Count, Q
from django.shortcuts import get_object_or_404
import logging

from .apps.models import (
    InventoryItem, ShoppingList, ShoppingItem, Recipe, RecipeIngredient,
    MealPlan, MealDay, ActivityLog, UserPreferences
)
from .serializers import (
    InventoryItemSerializer, ShoppingListSerializer, ShoppingItemSerializer,
    RecipeSerializer, MealPlanSerializer, MealDaySerializer,
    ActivityLogSerializer, UserSerializer, UserPreferencesSerializer,
    DashboardStatsSerializer
)

logger = logging.getLogger(__name__)


# ==================== ROOT VIEW ====================

class APIRootView(views.APIView):
    """Basic root view to confirm API is running"""
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            "name": "FreshLogic API",
            "status": "Online",
            "version": "1.0.0",
            "endpoints": {
                "inventory": "/api/inventory/",
                "shopping": "/api/shopping-lists/",
                "meal_plans": "/api/meal-plans/",
                "auth": "/api/auth/"
            }
        })

# ==================== INVENTORY ====================

class InventoryItemViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing inventory items
    GET    /api/inventory/           - List all items
    POST   /api/inventory/           - Create new item
    GET    /api/inventory/<id>/      - Retrieve item
    PUT    /api/inventory/<id>/      - Update item
    DELETE /api/inventory/<id>/      - Delete item
    """
    serializer_class = InventoryItemSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['category', 'status', 'location']
    search_fields = ['name', 'category']
    ordering_fields = ['created_at', 'expiry_date', 'name']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """Return inventory items for authenticated user only"""
        user = self.request.user
        if user.is_authenticated:
            return InventoryItem.objects.filter(user=user)
        return InventoryItem.objects.none()

    def list(self, request, *args, **kwargs):
        try:
            queryset = self.filter_queryset(self.get_queryset())
            serializer = self.get_serializer(queryset, many=True)
            return Response(serializer.data)
        except Exception as e:
            logger.exception("Error fetching inventory items:")
            return Response(
                {"detail": "An internal server error occurred while fetching inventory.", "error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def perform_create(self, serializer):
        """Create item and log activity"""
        item = serializer.save(user=self.request.user)
        ActivityLog.objects.create(
            user=self.request.user,
            action='add',
            item_name=item.name,
            details=f'Added {item.quantity} {item.unit} of {item.name}'
        )
    
    def perform_update(self, serializer):
        """Update item and log activity"""
        item = serializer.save()
        ActivityLog.objects.create(
            user=self.request.user,
            action='update',
            item_name=item.name,
            details=f'Updated {item.name} quantity to {item.quantity} {item.unit}'
        )
    
    def perform_destroy(self, instance):
        """Delete item and log activity"""
        name = instance.name
        instance.delete()
        ActivityLog.objects.create(
            user=self.request.user,
            action='delete',
            item_name=name,
            details=f'Deleted {name} from inventory'
        )
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get inventory statistics"""
        items = self.get_queryset()
        
        total_items = items.count()
        expiring_soon = items.filter(
            expiry_date__lte=timezone.now().date() + timezone.timedelta(days=2)
        ).count()
        low_stock = items.filter(quantity__lte=1).count()
        total_value = items.aggregate(Sum('price'))['price__sum'] or 0
        
        # Calculate health score
        health_score = 100
        health_score -= min(expiring_soon * 15, 50)  # -15 per expiring item, max -50
        health_score -= min(low_stock * 10, 30)      # -10 per low stock, max -30
        health_score = max(30, health_score)
        
        # Items by category
        items_by_category = {}
        for item in items:
            cat = item.get_category_display()
            items_by_category[cat] = items_by_category.get(cat, 0) + 1
        
        return Response({
            'total_items': total_items,
            'expiring_soon_count': expiring_soon,
            'low_stock_count': low_stock,
            'total_value': float(total_value),
            'health_score': health_score,
            'items_by_category': items_by_category
        })
    
    @action(detail=False, methods=['post'])
    def bulk_update(self, request):
        """Bulk update multiple items"""
        items_data = request.data.get('items', [])
        updated_items = []
        
        for item_data in items_data:
            item = get_object_or_404(
                InventoryItem,
                id=item_data.get('id'),
                user=request.user
            )
            serializer = self.get_serializer(item, data=item_data, partial=True)
            if serializer.is_valid():
                serializer.save()
                updated_items.append(serializer.data)
        
        return Response(updated_items, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['post'])
    def mark_purchased(self, request):
        """Mark item as purchased (for shopping list sync)"""
        item_id = request.data.get('item_id')
        item = get_object_or_404(InventoryItem, id=item_id, user=request.user)
        item.status = 'fresh'
        item.save()
        
        ActivityLog.objects.create(
            user=request.user,
            action='purchased',
            item_name=item.name,
            details=f'Marked {item.name} as purchased'
        )
        
        return Response(self.get_serializer(item).data)
    
    @action(detail=False, methods=['post'])
    def mark_expired(self, request):
        """Mark item as expired"""
        item_id = request.data.get('item_id')
        item = get_object_or_404(InventoryItem, id=item_id, user=request.user)
        item.status = 'expired'
        item.save()
        
        ActivityLog.objects.create(
            user=request.user,
            action='expired',
            item_name=item.name,
            details=f'Marked {item.name} as expired'
        )
        
        return Response(self.get_serializer(item).data)

# ==================== SHOPPING LISTS ====================

class ShoppingListViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing shopping lists.
    A user can have multiple shopping lists.
    """
    serializer_class = ShoppingListSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Return shopping lists for authenticated user only"""
        user = self.request.user
        if user.is_authenticated:
            return ShoppingList.objects.filter(user=user).prefetch_related('items')
        return ShoppingList.objects.none()

    def perform_create(self, serializer):
        """Create shopping list and associate with the current user."""
        serializer.save(user=self.request.user)

class ShoppingItemViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing individual shopping items.
    Items are associated with a user's default shopping list.
    """
    serializer_class = ShoppingItemSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Return shopping items for the authenticated user's default shopping list."""
        user = self.request.user
        if user.is_authenticated:
            # Get or create the user's default shopping list
            shopping_list, created = ShoppingList.objects.get_or_create(
                user=user,
                defaults={'name': f"{user.username}'s Shopping List"}
            )
            return ShoppingItem.objects.filter(shopping_list=shopping_list)
        return ShoppingItem.objects.none()

    def perform_create(self, serializer):
        """Create shopping item and associate with user's default shopping list."""
        user = self.request.user
        shopping_list, created = ShoppingList.objects.get_or_create(
            user=user,
            defaults={'name': f"{user.username}'s Shopping List"}
        )
        serializer.save(shopping_list=shopping_list)

    def perform_update(self, serializer):
        """Update shopping item."""
        serializer.save()

    def perform_destroy(self, instance):
        """Delete shopping item."""
        instance.delete()

# ==================== RECIPES ====================

class RecipeViewSet(viewsets.ModelViewSet):
    """ViewSet for managing recipes"""
    queryset = Recipe.objects.all()
    serializer_class = RecipeSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'prep_time', 'difficulty']

# ==================== MEAL PLANS ====================

class MealPlanViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing meal plans.
    Users can only see and manage their own meal plans.
    """
    serializer_class = MealPlanSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return MealPlan.objects.filter(user=self.request.user).prefetch_related('meals', 'meals__recipe')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def meta(self, request):
        """Returns metadata for building the meal plan UI dynamically."""
        return Response({
            "days": dict(MealDay.DAY_CHOICES),
            "meal_types": dict(MealDay.MEAL_TYPE_CHOICES)
        })

    @action(detail=False, methods=['get'])
    def latest(self, request):
        """Retrieve the most recent meal plan for the user."""
        plan = self.get_queryset().order_by('-week_starting').first()
        if not plan:
            return Response(
                {"detail": "No meal plans found. Create your first plan to get started!"}, 
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = self.get_serializer(plan)
        return Response(serializer.data)

    @action(detail=False, methods=['delete'])
    def clear_all(self, request):
        """Bulk delete all meal plans for the authenticated user."""
        plans = self.get_queryset()
        count = plans.count()
        plans.delete()
        return Response(
            {"detail": f"Successfully deleted {count} meal plans."},
            status=status.HTTP_200_OK
        )

class MealDayViewSet(viewsets.ModelViewSet):
    """
    ViewSet for individual meal assignments within a plan.
    """
    serializer_class = MealDaySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return MealDay.objects.filter(meal_plan__user=self.request.user)

    def create(self, request, *args, **kwargs):
        # Security: Ensure the target meal_plan belongs to the current user
        meal_plan_id = request.data.get('meal_plan')
        get_object_or_404(MealPlan, id=meal_plan_id, user=request.user)
        return super().create(request, *args, **kwargs)