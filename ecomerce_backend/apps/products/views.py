from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from .models import Category, Product
from .serializers import CategorySerializer, ProductListSerializer, ProductDetailSerializer

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para Categorías (solo lectura pública)
    El admin puede crear/editar/eliminar desde el admin de Django
    """
    queryset = Category.objects.filter(activo=True)
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['nombre_es', 'nombre_en', 'desc_es', 'desc_en']

class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para Productos (solo lectura pública)
    El admin gestiona productos desde el admin de Django
    """
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categorias__id', 'activo']
    search_fields = ['nombre_es', 'nombre_en', 'descripcion_es', 'descripcion_en']
    ordering_fields = ['precio_base', 'created_at', 'precio_actual']
    ordering = ['-created_at']  # Orden por defecto: más recientes primero
    
    def get_queryset(self):
        """Filtra solo productos activos y aplica ofertas en tiempo real"""
        return Product.objects.filter(activo=True).prefetch_related(
            'categorias', 'imagenes_extra'
        )
    
    def get_serializer_class(self):
        """Usa serializer ligero para listado y completo para detalle"""
        if self.action == 'list':
            return ProductListSerializer
        return ProductDetailSerializer
    
    @action(detail=True, methods=['get'])
    def relacionados(self, request, pk=None):
        """
        Endpoint para obtener productos relacionados (misma categoría)
        Excluye el producto actual y devuelve máximo 3
        """
        producto = self.get_object()
        categorias_ids = producto.categorias.values_list('id', flat=True)
        
        relacionados = Product.objects.filter(
            activo=True,
            categorias__id__in=categorias_ids
        ).exclude(id=producto.id).distinct()[:3]
        
        serializer = ProductListSerializer(relacionados, many=True, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def por_categoria(self, request):
        """
        Endpoint para filtrar productos por slug o id de categoría
        Uso: /api/products/por_categoria/?categoria_id=xxx
        """
        categoria_id = request.query_params.get('categoria_id')
        if not categoria_id:
            return Response(
                {"error": "Se requiere el parámetro categoria_id"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        categoria = get_object_or_404(Category, id=categoria_id, activo=True)
        productos = self.get_queryset().filter(categorias=categoria)
        
        page = self.paginate_queryset(productos)
        if page is not None:
            serializer = ProductListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = ProductListSerializer(productos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def en_oferta(self, request):
        """
        Endpoint para obtener solo productos en oferta actualmente
        """
        productos = self.get_queryset()
        # Filtramos en Python porque `esta_en_oferta` es un método, no un campo de BD
        productos_oferta = [p for p in productos if p.esta_en_oferta()]
        
        # Paginación manual
        page = self.paginate_queryset(productos_oferta)
        if page is not None:
            serializer = ProductListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = ProductListSerializer(productos_oferta, many=True)
        return Response(serializer.data)