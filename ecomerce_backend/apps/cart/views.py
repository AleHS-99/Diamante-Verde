from rest_framework import status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet
from django.shortcuts import get_object_or_404
from django.conf import settings
import uuid

from .models import Cart, CartItem
from .serializers import (
    CartItemSerializer, CartItemUpdateSerializer, 
    AddToCartSerializer, MiniCartSerializer
)
from products.models import Product
from currencies.models import Currency

class CartViewSet(GenericViewSet):
    """ViewSet para operaciones del carrito"""
    permission_classes = [permissions.AllowAny]
    
    def _get_or_create_cart(self, request):
        """Obtiene o crea el carrito basado en usuario autenticado o cookie"""
        cart = None
        
        # 1. Si usuario está autenticado, usar su carrito
        if request.user.is_authenticated:
            cart, created = Cart.objects.get_or_create(user=request.user)
            return cart
        
        # 2. Usuario anónimo: buscar por cookie
        cart_key = request.COOKIES.get(settings.CART_COOKIE_NAME)
        if cart_key:
            try:
                cart = Cart.objects.get(cart_key=cart_key, user__isnull=True)
                return cart
            except Cart.DoesNotExist:
                pass
        
        # 3. Crear nuevo carrito anónimo
        cart_key = str(uuid.uuid4())
        cart = Cart.objects.create(cart_key=cart_key)
        return cart
    
    def _get_cart_items_mini(self, cart):
        """Convierte los items del carrito a formato mini cart"""
        items = []
        for item in cart.items.select_related('product').all():
            items.append({
                'id': item.id,
                'product_id': item.product.id,
                'nombre_es': item.product.nombre_es,
                'nombre_en': item.product.nombre_en,
                'cantidad': item.quantity,
                'precio_unitario': float(item.product.precio_actual()),
                'subtotal': float(item.subtotal),
                'imagen_mini': item.product.img_portada.url if item.product.img_portada else None,
                'url_producto': f'/producto/{item.product.id}'  # El frontend decide la URL
            })
        
        # Obtener moneda base para mostrar
        moneda_base = Currency.objects.filter(es_base=True, activo=True).first()
        moneda_siglas = moneda_base.siglas if moneda_base else 'USD'
        moneda_simbolo = moneda_base.simbolo if moneda_base else '$'
        
        return {
            'total_items': cart.total_items,
            'subtotal': float(cart.subtotal),
            'moneda_siglas': moneda_siglas,
            'moneda_simbolo': moneda_simbolo,
            'items': items
        }
    
    @action(detail=False, methods=['get'])
    def mini(self, request):
        """Endpoint para obtener el mini cart (desplegable)"""
        cart = self._get_or_create_cart(request)
        mini_cart_data = self._get_cart_items_mini(cart)
        
        serializer = MiniCartSerializer(mini_cart_data)
        response = Response(serializer.data)
        
        # Si es anónimo y no tiene cookie, establecerla
        if not request.user.is_authenticated and cart.cart_key:
            response.set_cookie(
                settings.CART_COOKIE_NAME,
                cart.cart_key,
                max_age=settings.CART_COOKIE_AGE,
                httponly=True,
                samesite='Lax'
            )
        
        return response
    
    @action(detail=False, methods=['get'])
    def full(self, request):
        """Endpoint para obtener el carrito completo (página dedicada)"""
        cart = self._get_or_create_cart(request)
        items = cart.items.select_related('product').all()
        serializer = CartItemSerializer(items, many=True)
        
        response_data = {
            'id': cart.id,
            'items': serializer.data,
            'total_items': cart.total_items,
            'subtotal': float(cart.subtotal),
            'created_at': cart.created_at,
            'updated_at': cart.updated_at
        }
        
        response = Response(response_data)
        
        # Si es anónimo y no tiene cookie, establecerla
        if not request.user.is_authenticated and cart.cart_key:
            response.set_cookie(
                settings.CART_COOKIE_NAME,
                cart.cart_key,
                max_age=settings.CART_COOKIE_AGE,
                httponly=True,
                samesite='Lax'
            )
        
        return response
    
    @action(detail=False, methods=['post'])
    def add(self, request):
        """Añadir producto al carrito"""
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        product_id = serializer.validated_data['product_id']
        quantity = serializer.validated_data['quantity']
        
        # Obtener producto
        product = get_object_or_404(Product, id=product_id, activo=True)
        
        # Obtener o crear carrito
        cart = self._get_or_create_cart(request)
        
        # Añadir o actualizar item
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )
        
        if not created:
            cart_item.quantity += quantity
            cart_item.save()
        
        # Devolver el carrito actualizado (versión mini para el frontend)
        mini_cart_data = self._get_cart_items_mini(cart)
        
        response = Response({
            'success': True,
            'message': f'Producto añadido al carrito',
            'cart': mini_cart_data
        }, status=status.HTTP_200_OK)
        
        # Si es anónimo y no tiene cookie, establecerla
        if not request.user.is_authenticated and cart.cart_key:
            response.set_cookie(
                settings.CART_COOKIE_NAME,
                cart.cart_key,
                max_age=settings.CART_COOKIE_AGE,
                httponly=True,
                samesite='Lax'
            )
        
        return response
    
    @action(detail=False, methods=['post'])
    def update_idem(self, request):
        """Actualizar cantidad de un item del carrito"""
        item_id = request.data.get('item_id')
        quantity = request.data.get('quantity')
        
        if not item_id:
            return Response({'error': 'Se requiere item_id'}, status=status.HTTP_400_BAD_REQUEST)
        
        cart = self._get_or_create_cart(request)
        
        try:
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item no encontrado en el carrito'}, status=status.HTTP_404_NOT_FOUND)
        
        # Si quantity es 0, eliminar el item
        if quantity == 0:
            cart_item.delete()
            message = 'Producto eliminado del carrito'
        else:
            serializer = CartItemUpdateSerializer(cart_item, data={'quantity': quantity}, partial=True)
            serializer.is_valid(raise_exception=True)
            cart_item.quantity = quantity
            cart_item.save()
            message = 'Cantidad actualizada'
        
        mini_cart_data = self._get_cart_items_mini(cart)
        
        return Response({
            'success': True,
            'message': message,
            'cart': mini_cart_data
        })
    
    @action(detail=False, methods=['delete'])
    def remove(self, request):
        """Eliminar un item del carrito"""
        item_id = request.query_params.get('item_id') or request.data.get('item_id')
        
        if not item_id:
            return Response({'error': 'Se requiere item_id'}, status=status.HTTP_400_BAD_REQUEST)
        
        cart = self._get_or_create_cart(request)
        
        try:
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
            cart_item.delete()
        except CartItem.DoesNotExist:
            return Response({'error': 'Item no encontrado'}, status=status.HTTP_404_NOT_FOUND)
        
        mini_cart_data = self._get_cart_items_mini(cart)
        
        return Response({
            'success': True,
            'message': 'Producto eliminado del carrito',
            'cart': mini_cart_data
        })
    
    @action(detail=False, methods=['delete'])
    def clear(self, request):
        """Vaciar el carrito completamente"""
        cart = self._get_or_create_cart(request)
        cart.clear()
        
        mini_cart_data = self._get_cart_items_mini(cart)
        
        return Response({
            'success': True,
            'message': 'Carrito vaciado',
            'cart': mini_cart_data
        })
    
    @action(detail=False, methods=['post'])
    def merge(self, request):
        """
        Fusionar carrito anónimo con usuario autenticado.
        Este endpoint se llama después del login.
        """
        if not request.user.is_authenticated:
            return Response({'error': 'Se requiere autenticación'}, status=status.HTTP_401_UNAUTHORIZED)
        
        cart_key = request.data.get('cart_key')
        if not cart_key:
            return Response({'error': 'Se requiere cart_key'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Obtener carrito anónimo
        try:
            anon_cart = Cart.objects.get(cart_key=cart_key, user__isnull=True)
        except Cart.DoesNotExist:
            return Response({'error': 'Carrito anónimo no encontrado'}, status=status.HTTP_404_NOT_FOUND)
        
        # Obtener o crear carrito del usuario
        user_cart, created = Cart.objects.get_or_create(user=request.user)
        
        # Fusionar items: si el producto ya existe en user_cart, sumar cantidades
        for anon_item in anon_cart.items.all():
            user_item, item_created = CartItem.objects.get_or_create(
                cart=user_cart,
                product=anon_item.product,
                defaults={'quantity': anon_item.quantity}
            )
            if not item_created:
                user_item.quantity += anon_item.quantity
                user_item.save()
        
        # Eliminar carrito anónimo
        anon_cart.delete()
        
        # Devolver el carrito fusionado
        mini_cart_data = self._get_cart_items_mini(user_cart)
        
        response = Response({
            'success': True,
            'message': 'Carrito fusionado correctamente',
            'cart': mini_cart_data
        })
        
        # Limpiar la cookie del carrito anónimo
        response.delete_cookie(settings.CART_COOKIE_NAME)
        
        return response