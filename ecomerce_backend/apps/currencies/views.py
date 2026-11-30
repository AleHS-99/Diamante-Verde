from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from .models import Currency
from .serializers import CurrencySerializer, CurrencyConversionSerializer

class CurrencyViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para Monedas (solo lectura pública)
    El admin gestiona las monedas desde el admin de Django
    """
    queryset = Currency.objects.filter(activo=True)
    serializer_class = CurrencySerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    @action(detail=False, methods=['get'])
    def base(self, request):
        """Devuelve la moneda base del sistema"""
        moneda_base = Currency.objects.filter(es_base=True, activo=True).first()
        if moneda_base:
            serializer = self.get_serializer(moneda_base)
            return Response(serializer.data)
        return Response(
            {"error": "No hay moneda base configurada"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    @action(detail=False, methods=['post'])
    def convertir(self, request):
        """
        Convierte un precio entre dos monedas
        Ejemplo de request body:
        {
            "precio": 100.00,
            "moneda_origen_siglas": "USD",
            "moneda_destino_siglas": "CAD"
        }
        """
        serializer = CurrencyConversionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        data = serializer.validated_data
        precio = data['precio']
        origen_siglas = data['moneda_origen_siglas']
        destino_siglas = data['moneda_destino_siglas']
        
        # Obtener las monedas
        moneda_origen = Currency.objects.get(siglas=origen_siglas, activo=True)
        moneda_destino = Currency.objects.get(siglas=destino_siglas, activo=True)
        
        # Obtener moneda base
        moneda_base = Currency.objects.filter(es_base=True, activo=True).first()
        if not moneda_base:
            return Response(
                {"error": "No hay moneda base configurada"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        # Convertir a moneda base primero si es necesario
        if not moneda_origen.es_base:
            # Si origen no es base, convertir a base (dividiendo)
            precio_en_base = precio / moneda_origen.conversion
        else:
            precio_en_base = precio
        
        # Convertir de base a destino si es necesario
        if not moneda_destino.es_base:
            precio_final = precio_en_base * moneda_destino.conversion
        else:
            precio_final = precio_en_base
        
        # Redondear a 2 decimales
        precio_final = round(precio_final, 2)
        
        return Response({
            "precio_original": precio,
            "moneda_origen": origen_siglas,
            "precio_convertido": precio_final,
            "moneda_destino": destino_siglas,
            "tasa_usada": moneda_destino.conversion if not moneda_destino.es_base else 1,
            "simbolo_destino": moneda_destino.simbolo
        })