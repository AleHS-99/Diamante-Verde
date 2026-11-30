from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.db import transaction
from django.shortcuts import get_object_or_404
from currencies.models import Currency
from .models import Order, OrderItem
from .serializers import (
    OrderListSerializer, OrderDetailSerializer, 
    CreateOrderSerializer, UpdateOrderStatusSerializer
)

class IsAdminUser(permissions.BasePermission):
    """Permiso para usuarios administradores"""
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (
            request.user.is_admin_negocio or request.user.is_staff or request.user.is_superuser
        )

class OrderViewSet(viewsets.GenericViewSet):
    """ViewSet para pedidos"""
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        """Filtrar pedidos según el usuario"""
        user = self.request.user
        if user.is_authenticated and (user.is_admin_negocio or user.is_staff or user.is_superuser):
            # Admin ve todos los pedidos
            return Order.objects.all()
        elif user.is_authenticated:
            # Usuario normal ve solo sus pedidos
            return Order.objects.filter(user=user)
        # Anónimos no ven pedidos (necesitan autenticarse para ver su historial)
        return Order.objects.none()
    
    def get_serializer_class(self):
        if self.action == 'list':
            return OrderListSerializer
        return OrderDetailSerializer
    
    def _get_cart_from_request(self, request):
        """Obtener el carrito del usuario actual (autenticado o por cookie)"""
        from cart.views import CartViewSet
        cart_view = CartViewSet()
        cart_view.request = request
        return cart_view._get_or_create_cart(request)
    
    def list(self, request):
        """Listar pedidos del usuario"""
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    def retrieve(self, request, pk=None):
        """Ver detalle de un pedido específico"""
        queryset = self.get_queryset()
        order = get_object_or_404(queryset, pk=pk)
        serializer = self.get_serializer(order)
        return Response(serializer.data)
    
    @transaction.atomic
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def create_order(self, request):
        """
        Crear un pedido a partir del carrito actual
        """
        # Validar datos del formulario
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Obtener carrito
        cart = self._get_cart_from_request(request)
        
        # Verificar que el carrito no esté vacío
        if cart.total_items == 0:
            return Response(
                {'error': 'No puedes crear un pedido con el carrito vacío'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Obtener moneda base para el snapshot
        moneda_base = Currency.objects.filter(es_base=True, activo=True).first()
        if not moneda_base:
            return Response(
                {'error': 'No hay moneda base configurada en el sistema'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        # Calcular subtotal del carrito (ya está en moneda base)
        subtotal = cart.subtotal
        shipping_cost = serializer.validated_data.get('shipping_cost', 0)
        total = subtotal + shipping_cost
        
        # Crear el pedido
        order = Order.objects.create(
            user=request.user if request.user.is_authenticated else None,
            customer_name=serializer.validated_data['customer_name'],
            customer_phone=serializer.validated_data['customer_phone'],
            address=serializer.validated_data['address'],
            notes=serializer.validated_data.get('notes', ''),
            shipping_cost=shipping_cost,
            subtotal=subtotal,
            total=total,
            currency_snapshot={
                'siglas': moneda_base.siglas,
                'simbolo': moneda_base.simbolo,
                'nombre': moneda_base.nombre,
                'conversion': float(moneda_base.conversion)
            }
        )
        
        # Crear los items del pedido a partir del carrito
        for cart_item in cart.items.select_related('product').all():
            OrderItem.objects.create(
                order=order,
                product_id=cart_item.product.id,
                product_name=cart_item.product.nombre_es,
                product_name_en=cart_item.product.nombre_en,
                product_price=cart_item.product.precio_actual(),
                quantity=cart_item.quantity,
                subtotal=cart_item.subtotal,
                product_image_url=cart_item.product.img_portada.url if cart_item.product.img_portada else None
            )
        
        # Vaciar el carrito
        cart.clear()
        
        # Devolver el pedido creado
        order_serializer = OrderDetailSerializer(order)
        
        return Response({
            'success': True,
            'message': 'Pedido creado exitosamente',
            'order': order_serializer.data
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['patch'], permission_classes=[IsAdminUser])
    def update_status(self, request, pk=None):
        """
        Actualizar el estado de un pedido (solo admin)
        """
        order = get_object_or_404(Order, pk=pk)
        serializer = UpdateOrderStatusSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response({
            'success': True,
            'message': f'Estado del pedido actualizado a {order.get_status_display()}',
            'status': order.status,
            'status_display': order.get_status_display()
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAdminUser])
    def admin_all(self, request):
        """
        Listar todos los pedidos para el admin (con filtros opcionales)
        """
        queryset = Order.objects.all()
        
        # Filtros opcionales
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        date_from = request.query_params.get('date_from')
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        
        date_to = request.query_params.get('date_to')
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        
        order_by = request.query_params.get('order_by', '-created_at')
        queryset = queryset.order_by(order_by)
        
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = OrderListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = OrderListSerializer(queryset, many=True)
        return Response(serializer.data)