from django.contrib import admin
from .models import (
    InventoryItem, ShoppingList, ShoppingItem, Recipe, 
    RecipeIngredient, MealPlan, MealDay, ActivityLog, UserPreferences
)

@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    """
    Customizes the display of Inventory Items in the admin panel.
    """
    list_display = ('name', 'category', 'quantity', 'unit', 'expiry_date', 'status')
    list_filter = ('category', 'status', 'location')
    search_fields = ('name', 'notes')
    actions = ['mark_as_expired']
    save_as = True  # This adds a "Save as new" button when you are editing an item

    @admin.action(description='Mark selected items as Expired')
    def mark_as_expired(self, request, queryset):
        updated = queryset.update(status='expired')
        self.message_user(request, f'{updated} items were successfully marked as expired.')

# Register the remaining models with default settings
admin.site.register(ShoppingList)
admin.site.register(ShoppingItem)
admin.site.register(Recipe)
admin.site.register(RecipeIngredient)
admin.site.register(MealPlan)
admin.site.register(MealDay)
admin.site.register(ActivityLog)
admin.site.register(UserPreferences)