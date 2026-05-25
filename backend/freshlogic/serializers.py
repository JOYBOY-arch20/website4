from rest_framework import serializers
from django.contrib.auth import get_user_model # More flexible than importing User directly
from django.contrib.auth.password_validation import validate_password

# This ensures that if you change your User model in settings.py, 
# this file won't crash.
User = get_user_model()

from .apps.models import (
    InventoryItem, ShoppingList, ShoppingItem, Recipe, RecipeIngredient,
    MealPlan, MealDay, ActivityLog, UserPreferences
)

# ==================== HELPERS ====================

class FlexibleChoiceField(serializers.ChoiceField):
    """
    A ChoiceField that allows inputting either the Choice Key 
    or the human-readable Choice Label.
    """
    def to_internal_value(self, data):
        if data == '' or data is None:
            return None
        
        for key, label in self.choices.items():
            if label == data or str(key) == str(data):
                return key
        return super().to_internal_value(data)


# ==================== AUTHENTICATION SERIALIZERS ====================

class UserRegistrationSerializer(serializers.ModelSerializer):
    password2 = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'first_name', 'last_name', 'password', 'password2')
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def validate(self, data):
        if data['password'] != data.pop('password2'):
            raise serializers.ValidationError({'password': 'Passwords do not match'})
        
        validate_password(data['password'])
        return data
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'date_joined')
        read_only_fields = ('id', 'date_joined')


class UserPreferencesSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreferences
        fields = ('id', 'theme', 'notifications_enabled', 'default_location', 'currency')


# ==================== INVENTORY SERIALIZERS ====================

class InventoryItemSerializer(serializers.ModelSerializer):
    # Override category to use FlexibleChoiceField so it accepts "Dairy & Eggs"
    category = FlexibleChoiceField(
        choices=InventoryItem._meta.get_field('category').choices,
        required=False
    )

    class Meta:
        model = InventoryItem
        fields = ('id', 'name', 'category', 'quantity', 'unit', 'expiry_date', 
                  'status', 'price', 'location', 'notes', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


# ==================== SHOPPING LIST SERIALIZERS ====================

class ShoppingItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShoppingItem
        fields = ('id', 'shopping_list', 'name', 'category', 'quantity', 'unit', 'estimated', 'priority')
        read_only_fields = ('id', 'shopping_list')


class ShoppingListSerializer(serializers.ModelSerializer):
    items = ShoppingItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = ShoppingList
        fields = ('id', 'name', 'created_at', 'completed_at', 'items')


# ==================== RECIPE SERIALIZERS ====================

class RecipeIngredientSerializer(serializers.ModelSerializer):
    class Meta:
        model = RecipeIngredient
        fields = ('id', 'recipe', 'name', 'quantity', 'unit')


class RecipeSerializer(serializers.ModelSerializer):
    ingredients = RecipeIngredientSerializer(many=True, read_only=True)
    
    class Meta:
        model = Recipe
        fields = ('id', 'name', 'description', 'prep_time', 'servings', 
                  'difficulty', 'calories', 'ingredients')


# ==================== MEAL PLAN SERIALIZERS ====================

class MealDaySerializer(serializers.ModelSerializer):
    recipe_name = serializers.ReadOnlyField(source='recipe.name')
    recipe_calories = serializers.ReadOnlyField(source='recipe.calories')
    day_display = serializers.CharField(source='get_day_display', read_only=True)
    meal_type_display = serializers.CharField(source='get_meal_type_display', read_only=True)

    # Allow the frontend to send "Monday" or "MON"
    day = FlexibleChoiceField(choices=MealDay.DAY_CHOICES)
    meal_type = FlexibleChoiceField(choices=MealDay.MEAL_TYPE_CHOICES)
    
    class Meta:
        model = MealDay
        fields = (
            'id', 'meal_plan', 'day', 'day_display', 
            'meal_type', 'meal_type_display', 'recipe', 'recipe_name', 'recipe_calories'
        )



class MealPlanSerializer(serializers.ModelSerializer):
    meals = MealDaySerializer(many=True, read_only=True)
    
    class Meta:
        model = MealPlan
        fields = ('id', 'week_starting', 'meals', 'created_at', 'updated_at')


# ==================== ACTIVITY LOG SERIALIZER ====================

class ActivityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityLog
        fields = ('id', 'user', 'action', 'item_name', 'details', 'created_at')
        read_only_fields = ('id', 'created_at')


# ==================== DASHBOARD SERIALIZER ====================

class DashboardStatsSerializer(serializers.Serializer):
    total_items = serializers.IntegerField()
    expiring_soon_count = serializers.IntegerField()
    low_stock_count = serializers.IntegerField()
    total_value = serializers.FloatField()
    health_score = serializers.IntegerField()
    items_by_category = serializers.JSONField()