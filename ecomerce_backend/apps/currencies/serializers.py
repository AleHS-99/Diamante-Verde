from rest_framework import serializers
from .models import Currency

class CurrencySerializer(serializers.ModelSerializer):
    """Serializer para monedas"""
    flag_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Currency
        fields = ['id', 'nombre', 'siglas', 'simbolo', 'flag', 'flag_url', 
                  'conversion', 'es_base', 'activo', 'created_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_flag_url(self, obj):
        """Devuelve la URL completa de la bandera"""
        if obj.flag:
            return obj.flag.url
        return None

class CurrencyConversionSerializer(serializers.Serializer):
    """Serializer para convertir precios (no está vinculado a un modelo)"""
    precio = serializers.DecimalField(max_digits=10, decimal_places=2)
    moneda_origen_siglas = serializers.CharField(max_length=3)
    moneda_destino_siglas = serializers.CharField(max_length=3)
    
    def validate_moneda_origen_siglas(self, value):
        """Validar que la moneda origen exista"""
        if not Currency.objects.filter(siglas=value.upper(), activo=True).exists():
            raise serializers.ValidationError(f"Moneda {value} no existe o no está activa")
        return value.upper()
    
    def validate_moneda_destino_siglas(self, value):
        """Validar que la moneda destino exista"""
        if not Currency.objects.filter(siglas=value.upper(), activo=True).exists():
            raise serializers.ValidationError(f"Moneda {value} no existe o no está activa")
        return value.upper()