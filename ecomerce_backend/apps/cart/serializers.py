from rest_framework import serializers
from .models import Cart, CartItem
from products.models import Product
from products.serializers import ProductListSerializer

class CartItemSerializer(serializers.ModelSerializer):
    """Serializer para items del carrito"""
    product_id = serializers.UUIDField(write_only=True)
    product_name_es = serializers.CharField(source='product.nombre_es', read_only=True)
    product_name_en = serializers.CharField(source='product.nombre_en', read_only=True)
    product_img_portada_url = serializers.SerializerMethodField()
    precio_unitario = serializers.DecimalField(source='product.precio_actual', max_digits=10, decimal_places=2, read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = CartItem
        fields = ['id', 'product_id', 'product', 'product_name_es', 'product_name_en', 
                  'product_img_portada_url', 'quantity', 'precio_unitario', 'subtotal']
        read_only_fields = ['id', 'product']
    
    def get_product_img_portada_url(self, obj):
        if obj.product.img_portada:
            return obj.product.img_portada.url
        return None
    
    def validate_product_id(self, value):
        """Validar que el producto exista y esté activo"""
        try:
            product = Product.objects.get(id=value, activo=True)
            return product.id
        except Product.DoesNotExist:
            raise serializers.ValidationError("Producto no existe o no está disponible")
    
    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("La cantidad debe ser al menos 1")
        if value > 999:
            raise serializers.ValidationError("No puedes agregar más de 999 unidades")
        return value

class CartItemUpdateSerializer(serializers.ModelSerializer):
    """Serializer para actualizar cantidad de un item"""
    class Meta:
        model = CartItem
        fields = ['quantity']
    
    def validate_quantity(self, value):
        if value < 0:
            raise serializers.ValidationError("La cantidad no puede ser negativa")
        if value == 0:
            # Si la cantidad es 0, se eliminará el item (lo manejamos en la vista)
            return value
        if value > 999:
            raise serializers.ValidationError("No puedes tener más de 999 unidades")
        return value

class MiniCartItemSerializer(serializers.Serializer):
    """Serializer ligero para el mini cart (desplegable)"""
    id = serializers.UUIDField()
    product_id = serializers.UUIDField()
    nombre_es = serializers.CharField()
    nombre_en = serializers.CharField()
    cantidad = serializers.IntegerField()
    precio_unitario = serializers.DecimalField(max_digits=10, decimal_places=2)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2)
    imagen_mini = serializers.URLField(required=False, allow_null=True)
    url_producto = serializers.CharField()  # slug o ID para el frontend

class MiniCartSerializer(serializers.Serializer):
    """Serializer para respuesta del mini cart"""
    total_items = serializers.IntegerField()
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2)
    moneda_siglas = serializers.CharField(default='USD')
    moneda_simbolo = serializers.CharField(default='$')
    items = MiniCartItemSerializer(many=True)

class AddToCartSerializer(serializers.Serializer):
    """Serializer para añadir producto al carrito"""
    product_id = serializers.UUIDField()
    quantity = serializers.IntegerField(min_value=1, max_value=999, default=1)