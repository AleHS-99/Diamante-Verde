from django.db import models
from django.utils import timezone
from django.core.validators import MinValueValidator
import uuid

class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nombre_es = models.CharField(max_length=100, verbose_name="Nombre (Español)")
    nombre_en = models.CharField(max_length=100, verbose_name="Nombre (Inglés)")
    desc_es = models.TextField(blank=True, verbose_name="Descripción (Español)")
    desc_en = models.TextField(blank=True, verbose_name="Descripción (Inglés)")
    activo = models.BooleanField(default=True, verbose_name="Activo")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    img_portada = models.ImageField(
        upload_to='categorias/portadas/',
        verbose_name="Imagen portada",
        help_text="Selecciona la imagen principal de la categoría"
    )

    class Meta:
        verbose_name = "Categoría"
        verbose_name_plural = "Categorías"
        ordering = ['nombre_es']

    def __str__(self):
        return f"{self.nombre_es} / {self.nombre_en}"

class Product(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Multi-idioma
    nombre_es = models.CharField(max_length=200, verbose_name="Nombre (Español)")
    nombre_en = models.CharField(max_length=200, verbose_name="Nombre (Inglés)")
    descripcion_es = models.TextField(verbose_name="Descripción (Español)")
    descripcion_en = models.TextField(verbose_name="Descripción (Inglés)")
    
    # Precios
    precio_base = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)],
        verbose_name="Precio base (moneda base)"
    )
    
    # Oferta con fechas
    precio_rebajado = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        null=True, 
        blank=True, 
        validators=[MinValueValidator(0)],
        verbose_name="Precio rebajado"
    )
    oferta_inicio = models.DateTimeField(
        null=True, 
        blank=True, 
        verbose_name="Inicio de oferta"
    )
    oferta_fin = models.DateTimeField(
        null=True, 
        blank=True, 
        verbose_name="Fin de oferta"
    )
    
    # Imágenes (ahora sí, usando ImageField)
    img_portada = models.ImageField(
        upload_to='productos/portadas/',
        verbose_name="Imagen portada",
        help_text="Selecciona la imagen principal del producto"
    )
    
    # Relaciones
    categorias = models.ManyToManyField(
        Category, 
        related_name='productos',
        verbose_name="Categorías"
    )
    
    # Estado
    activo = models.BooleanField(default=True, verbose_name="Activo")
    
    # Auditoría
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Producto"
        verbose_name_plural = "Productos"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['precio_base']),
            models.Index(fields=['activo']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.nombre_es} - {self.precio_base}"

    def esta_en_oferta(self):
        if not self.precio_rebajado:
            return False
        ahora = timezone.now()
        if self.oferta_inicio and self.oferta_fin:
            return self.oferta_inicio <= ahora <= self.oferta_fin
        return False

    def precio_actual(self):
        return self.precio_rebajado if self.esta_en_oferta() else self.precio_base

class ProductImage(models.Model):
    """Imágenes adicionales del producto (galería)"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    producto = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='imagenes_extra')
    imagen = models.ImageField(
        upload_to='productos/contexto/',
        verbose_name="Imagen adicional"
    )
    orden = models.PositiveIntegerField(default=0, verbose_name="Orden de visualización")
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['orden', 'created_at']
        verbose_name = "Imagen adicional"
        verbose_name_plural = "Imágenes adicionales"
    
    def __str__(self):
        return f"Imagen {self.orden} - {self.producto.nombre_es}"