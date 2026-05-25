from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator


class InventoryItem(models.Model):
    """Model for grocery inventory items"""
    CATEGORY_CHOICES = [
        ('produce', 'Produce'),
        ('dairy', 'Dairy & Eggs'),
        ('meat', 'Meat & Poultry'),
        ('bakery', 'Bakery'),
        ('pantry', 'Pantry'),
        ('beverages', 'Beverages'),
    ]
    
    STATUS_CHOICES = [
        ('fresh', 'Fresh'),
        ('expiring_soon', 'Expiring Soon'),
        ('low_stock', 'Low Stock'),
        ('expired', 'Expired'),
    ]
    
    LOCATION_CHOICES = [
        ('fridge', 'Refrigerator'),
        ('freezer', 'Freezer'),
        ('pantry', 'Pantry'),
        ('counter', 'Counter'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='inventory_items')
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    unit = models.CharField(max_length=50)
    expiry_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='fresh')
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    location = models.CharField(max_length=20, choices=LOCATION_CHOICES, default='fridge')
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} ({self.quantity} {self.unit})"


class ShoppingList(models.Model):
    """Model for shopping lists"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='shopping_lists')
    name = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return self.name


class ShoppingItem(models.Model):
    """Model for items in shopping list"""
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('normal', 'Normal'),
        ('high', 'High'),
    ]
    
    shopping_list = models.ForeignKey(ShoppingList, on_delete=models.CASCADE, related_name='items')
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=50)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50)
    estimated = models.DecimalField(max_digits=10, decimal_places=2)
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='normal')
    
    def __str__(self):
        return self.name


class Recipe(models.Model):
    """Model for recipes"""
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField()
    prep_time = models.IntegerField()  # in minutes
    servings = models.IntegerField()
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES)
    calories = models.IntegerField()
    
    def __str__(self):
        return self.name


class RecipeIngredient(models.Model):
    """Model for recipe ingredients"""
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE, related_name='ingredients')
    name = models.CharField(max_length=200)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50)
    
    def __str__(self):
        return f"{self.name} ({self.quantity} {self.unit})"


class MealPlan(models.Model):
    """Model for meal plans"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='meal_plans')
    week_starting = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Meal Plan - Week of {self.week_starting}"


class MealDay(models.Model):
    """Model for meals on specific days"""
    DAY_CHOICES = [
        ('MON', 'Monday'),
        ('TUE', 'Tuesday'),
        ('WED', 'Wednesday'),
        ('THU', 'Thursday'),
        ('FRI', 'Friday'),
        ('SAT', 'Saturday'),
        ('SUN', 'Sunday'),
    ]
    
    MEAL_TYPE_CHOICES = [
        ('breakfast', 'Breakfast'),
        ('lunch', 'Lunch'),
        ('dinner', 'Dinner'),
        ('snack', 'Snack'),
    ]
    
    meal_plan = models.ForeignKey(MealPlan, on_delete=models.CASCADE, related_name='meals')
    day = models.CharField(max_length=3, choices=DAY_CHOICES)
    meal_type = models.CharField(max_length=20, choices=MEAL_TYPE_CHOICES)
    recipe = models.ForeignKey(Recipe, on_delete=models.SET_NULL, null=True, blank=True)
    
    def __str__(self):
        return f"{self.get_day_display()} - {self.get_meal_type_display()}"


class ActivityLog(models.Model):
    """Model for activity logging"""
    ACTION_CHOICES = [
        ('add', 'Added'),
        ('update', 'Updated'),
        ('delete', 'Deleted'),
        ('purchased', 'Purchased'),
        ('expired', 'Expired'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    item_name = models.CharField(max_length=200)
    details = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.action} - {self.item_name}"


class UserPreferences(models.Model):
    """Model for user preferences"""
    THEME_CHOICES = [
        ('light', 'Light'),
        ('dark', 'Dark'),
        ('auto', 'Auto'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='preferences')
    theme = models.CharField(max_length=20, choices=THEME_CHOICES, default='light')
    notifications_enabled = models.BooleanField(default=True)
    default_location = models.CharField(max_length=50, default='fridge')
    currency = models.CharField(max_length=3, default='USD')
    
    def __str__(self):
        return f"{self.user.username} Preferences"