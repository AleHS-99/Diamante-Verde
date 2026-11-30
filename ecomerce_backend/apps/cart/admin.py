from django.contrib import admin
from .models import Cart, CartItem

class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    readonly_fields = ('product', 'quantity', 'subtotal')
    fields = ('product', 'quantity', 'subtotal')
    can_delete = False

@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'cart_key', 'total_items', 'subtotal', 'updated_at')
    list_filter = ('created_at', 'updated_at')
    search_fields = ('user__username', 'user__email', 'cart_key')
    readonly_fields = ('id', 'created_at', 'updated_at', 'total_items', 'subtotal')
    inlines = [CartItemInline]
    
    fieldsets = (
        ('Información del carrito', {
            'fields': ('user', 'cart_key')
        }),
        ('Resumen', {
            'fields': ('total_items', 'subtotal')
        }),
        ('Auditoría', {
            'fields': ('created_at', 'updated_at')
        }),
    )

@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'cart', 'product', 'quantity', 'subtotal', 'updated_at')
    list_filter = ('created_at', 'updated_at')
    search_fields = ('cart__user__username', 'product__nombre_es', 'product__nombre_en')
    readonly_fields = ('id', 'created_at', 'updated_at', 'subtotal')