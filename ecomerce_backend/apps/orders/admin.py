from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html
from .models import Order, OrderItem

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product_name', 'product_name_en', 'product_price', 'quantity', 'subtotal')
    fields = ('product_name', 'product_name_en', 'product_price', 'quantity', 'subtotal')
    can_delete = False
    max_num = 0

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'customer_name', 'customer_phone', 'status', 'total', 'created_at', 'user_link')
    list_filter = ('status', 'created_at', 'updated_at')
    search_fields = ('order_number', 'customer_name', 'customer_phone', 'address', 'user__username', 'user__email')
    readonly_fields = ('id', 'order_number', 'subtotal', 'total', 'created_at', 'updated_at', 'currency_snapshot')
    list_editable = ('status',)
    inlines = [OrderItemInline]
    
    fieldsets = (
        ('Información del pedido', {
            'fields': ('order_number', 'status', 'user')
        }),
        ('Datos del cliente', {
            'fields': ('customer_name', 'customer_phone', 'address', 'notes')
        }),
        ('Totales', {
            'fields': ('subtotal', 'shipping_cost', 'total')
        }),
        ('Información histórica', {
            'fields': ('currency_snapshot',),
            'classes': ('collapse',)
        }),
        ('Auditoría', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def user_link(self, obj):
        if obj.user:
            url = reverse('admin:users_user_change', args=[obj.user.id])
            return format_html('<a href="{}">{}</a>', url, obj.user.username)
        return "Anónimo"
    user_link.short_description = 'Usuario'
    
    actions = ['mark_as_paid', 'mark_as_completed', 'mark_as_rejected']
    
    def mark_as_paid(self, request, queryset):
        queryset.update(status=Order.STATUS_PAID)
    mark_as_paid.short_description = 'Marcar como Pagado'
    
    def mark_as_completed(self, request, queryset):
        queryset.update(status=Order.STATUS_COMPLETED)
    mark_as_completed.short_description = 'Marcar como Realizado/Entregado'
    
    def mark_as_rejected(self, request, queryset):
        queryset.update(status=Order.STATUS_REJECTED)
    mark_as_rejected.short_description = 'Marcar como Rechazado'

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('order', 'product_name', 'quantity', 'product_price', 'subtotal')
    list_filter = ('created_at',)
    search_fields = ('order__order_number', 'product_name', 'product_name_en')
    readonly_fields = ('id', 'created_at')