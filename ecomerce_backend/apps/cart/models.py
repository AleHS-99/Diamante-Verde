from django.db import models
from django.conf import settings
from products.models import Product
import uuid

class Cart(models.Model):
    """Modelo de carrito de compras (soporta anónimos y autenticados)"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='cart',
        verbose_name="Usuario (si está autenticado)"
    )
    cart_key = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True,
        verbose_name="Clave para cookie (usuarios anónimos)",
        help_text="Se genera UUID para identificar carritos sin usuario"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Carrito"
        verbose_name_plural = "Carritos"
        indexes = [
            models.Index(fields=['cart_key']),
            models.Index(fields=['user']),
        ]

    def __str__(self):
        if self.user:
            return f"Carrito de {self.user.username}"
        return f"Carrito anónimo {self.cart_key[:8]}"

    @property
    def total_items(self):
        """Número total de productos en el carrito (suma de cantidades)"""
        return sum(item.quantity for item in self.items.all())

    @property
    def subtotal(self):
        """Subtotal del carrito en moneda base (sin impuestos ni envío)"""
        return sum(item.subtotal for item in self.items.all())

    def clear(self):
        """Vaciar carrito"""
        self.items.all().delete()

class CartItem(models.Model):
    """Producto individual dentro de un carrito"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name="Carrito"
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='cart_items',
        verbose_name="Producto"
    )
    quantity = models.PositiveIntegerField(default=1, verbose_name="Cantidad")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Producto en carrito"
        verbose_name_plural = "Productos en carrito"
        unique_together = ['cart', 'product']  # Evita duplicados
        indexes = [
            models.Index(fields=['cart', 'product']),
        ]

    def __str__(self):
        return f"{self.quantity} x {self.product.nombre_es}"

    @property
    def subtotal(self):
        """Subtotal del item (precio actual del producto * cantidad)"""
        return self.product.precio_actual() * self.quantity