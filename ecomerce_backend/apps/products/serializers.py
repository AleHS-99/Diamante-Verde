from rest_framework import serializers
from .models import Category, Product, ProductImage

class CategorySerializer(serializers.ModelSerializer):
    """Serializer para Categorías"""
    img_portada_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ['id', 'nombre_es', 'nombre_en', 'desc_es', 'desc_en', 
                  'img_portada', 'img_portada_url', 'activo', 'created_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_img_portada_url(self, obj):
        """Devuelve la URL completa de la imagen de portada"""
        if obj.img_portada:
            return obj.img_portada.url
        return None

class ProductImageSerializer(serializers.ModelSerializer):
    """Serializer para imágenes adicionales"""
    imagen_url = serializers.SerializerMethodField()
    
    class Meta:
        model = ProductImage
        fields = ['id', 'imagen', 'imagen_url', 'orden']
        read_only_fields = ['id']
    
    def get_imagen_url(self, obj):
        if obj.imagen:
            return obj.imagen.url
        return None

class ProductListSerializer(serializers.ModelSerializer):
    """Serializer para listado de productos (ligero, sin descripciones largas)"""
    precio_actual = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    esta_en_oferta = serializers.BooleanField(read_only=True)
    img_portada_url = serializers.SerializerMethodField()
    categorias_nombres = serializers.SerializerMethodField()
    
    class Meta:
        model = Product
        fields = ['id', 'nombre_es', 'nombre_en', 'precio_base', 'precio_actual', 
                  'esta_en_oferta', 'img_portada', 'img_portada_url', 
                  'categorias_nombres', 'activo', 'created_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_img_portada_url(self, obj):
        if obj.img_portada:
            return obj.img_portada.url
        return None
    
    def get_categorias_nombres(self, obj):
        """Devuelve los nombres de las categorías en ambos idiomas"""
        return [
            {'id': cat.id, 'nombre_es': cat.nombre_es, 'nombre_en': cat.nombre_en}
            for cat in obj.categorias.filter(activo=True)
        ]

class ProductDetailSerializer(serializers.ModelSerializer):
    """Serializer para detalle de producto (completo, con imágenes adicionales)"""
    precio_actual = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    esta_en_oferta = serializers.BooleanField(read_only=True)
    img_portada_url = serializers.SerializerMethodField()
    imagenes_extra = ProductImageSerializer(many=True, read_only=True)
    categorias = CategorySerializer(many=True, read_only=True)
    
    class Meta:
        model = Product
        fields = ['id', 'nombre_es', 'nombre_en', 'descripcion_es', 'descripcion_en',
                  'precio_base', 'precio_rebajado', 'precio_actual', 'esta_en_oferta',
                  'oferta_inicio', 'oferta_fin', 'img_portada', 'img_portada_url',
                  'imagenes_extra', 'categorias', 'activo', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_img_portada_url(self, obj):
        if obj.img_portada:
            return obj.img_portada.url
        return None