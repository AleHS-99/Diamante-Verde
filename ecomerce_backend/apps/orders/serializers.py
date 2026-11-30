from rest_framework import serializers
from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer para items del pedido"""
    class Meta:
        model = OrderItem
        fields = ['id', 'product_name', 'product_name_en', 'product_price', 'quantity', 'subtotal', 'product_image_url']

class OrderListSerializer(serializers.ModelSerializer):
    """Serializer para listado de pedidos (versión ligera)"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    total_items = serializers.SerializerMethodField()
    
    class Meta:
        model = Order
        fields = ['id', 'order_number', 'status', 'status_display', 'customer_name', 
                  'total', 'created_at', 'total_items']
        read_only_fields = ['id', 'order_number', 'created_at']
    
    def get_total_items(self, obj):
        return obj.items.count()

class OrderDetailSerializer(serializers.ModelSerializer):
    """Serializer para detalle de pedido (completo)"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True, default='Anónimo')
    user_email = serializers.CharField(source='user.email', read_only=True, default='')
    
    class Meta:
        model = Order
        fields = ['id', 'order_number', 'status', 'status_display', 'user', 'user_username', 'user_email',
                  'customer_name', 'customer_phone', 'address', 'notes', 'shipping_cost',
                  'subtotal', 'total', 'currency_snapshot', 'items', 'created_at', 'updated_at']
        read_only_fields = ['id', 'order_number', 'subtotal', 'total', 'currency_snapshot', 
                            'created_at', 'updated_at']

class CreateOrderSerializer(serializers.Serializer):
    """Serializer para crear un pedido desde el carrito"""
    customer_name = serializers.CharField(max_length=200)
    customer_phone = serializers.CharField(max_length=17)
    address = serializers.CharField()
    notes = serializers.CharField(required=False, allow_blank=True)
    shipping_cost = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, default=0)

class UpdateOrderStatusSerializer(serializers.ModelSerializer):
    """Serializer para actualizar el estado del pedido (solo admin)"""
    class Meta:
        model = Order
        fields = ['status']
    
    def validate_status(self, value):
        valid_statuses = [choice[0] for choice in Order.STATUS_CHOICES]
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Estado inválido. Opciones: {valid_statuses}")
        return value