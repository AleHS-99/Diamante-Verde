from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator
import uuid
from datetime import datetime

class Order(models.Model):
    """Modelo de pedido (congela la información al momento de la compra)"""
    
    # Estados del pedido
    STATUS_PENDING = 'pending'
    STATUS_PAID = 'paid'
    STATUS_COMPLETED = 'completed'
    STATUS_REJECTED = 'rejected'
    
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pendiente'),
        (STATUS_PAID, 'Pagado'),
        (STATUS_COMPLETED, 'Realizado/Entregado'),
        (STATUS_REJECTED, 'Rechazado'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Relación con usuario (puede ser nulo para compras anónimas)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='orders',
        verbose_name="Usuario"
    )
    
    # Número de pedido legible
    order_number = models.CharField(
        max_length=20,
        unique=True,
        editable=False,
        verbose_name="Número de pedido"
    )
    
    # Estado
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
        verbose_name="Estado"
    )
    
    # Datos de envío (congelados en el momento del pedido)
    customer_name = models.CharField(max_length=200, verbose_name="Nombre del receptor")
    customer_phone = models.CharField(max_length=17, verbose_name="Teléfono del receptor")
    address = models.TextField(verbose_name="Dirección de envío")
    notes = models.TextField(blank=True, verbose_name="Notas adicionales")
    
    # Datos de envío (negociado con el cliente)
    shipping_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        verbose_name="Costo de envío (moneda base)"
    )
    
    # Totales (en moneda base)
    subtotal = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name="Subtotal (productos)"
    )
    total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name="Total (subtotal + envío)"
    )
    
    # Snapshot de la moneda base (para referencia histórica)
    currency_snapshot = models.JSONField(
        default=dict,
        verbose_name="Snapshot de moneda",
        help_text="Copia de la moneda base al momento del pedido"
    )
    
    # Auditoría
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Pedido"
        verbose_name_plural = "Pedidos"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order_number']),
            models.Index(fields=['status']),
            models.Index(fields=['user']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.order_number} - {self.customer_name} - {self.get_status_display()}"
    
    def save(self, *args, **kwargs):
        """Generar número de pedido automáticamente si es nuevo"""
        if not self.order_number:
            # Formato: ORD-YYYYMMDD-XXXX
            today = datetime.now().strftime('%Y%m%d')
            # Obtener el último número del día
            last_order = Order.objects.filter(
                order_number__startswith=f'ORD-{today}'
            ).order_by('-order_number').first()
            
            if last_order:
                last_num = int(last_order.order_number.split('-')[-1])
                new_num = last_num + 1
            else:
                new_num = 1
            
            self.order_number = f'ORD-{today}-{new_num:04d}'
        
        super().save(*args, **kwargs)

class OrderItem(models.Model):
    """Producto dentro de un pedido (congela nombre y precio)"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name="Pedido"
    )
    
    # Snapshot del producto (para preservar información histórica)
    product_id = models.UUIDField(verbose_name="ID del producto original", null=True, blank=True)
    product_name = models.CharField(max_length=200, verbose_name="Nombre del producto (español)")
    product_name_en = models.CharField(max_length=200, verbose_name="Nombre del producto (inglés)")
    product_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name="Precio unitario al momento de la compra"
    )
    quantity = models.PositiveIntegerField(default=1, verbose_name="Cantidad")
    subtotal = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name="Subtotal (precio * cantidad)"
    )
    
    # Referencia visual (opcional)
    product_image_url = models.URLField(max_length=500, blank=True, null=True, verbose_name="URL de la imagen del producto")
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = "Producto del pedido"
        verbose_name_plural = "Productos del pedido"
        ordering = ['id']
    
    def __str__(self):
        return f"{self.quantity} x {self.product_name} (Pedido: {self.order.order_number})"