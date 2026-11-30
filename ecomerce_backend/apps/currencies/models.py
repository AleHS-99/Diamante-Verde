from django.db import models
import uuid

class Currency(models.Model):
    """Monedas disponibles en el sistema para conversión de precios"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Información de la moneda
    nombre = models.CharField(max_length=50, verbose_name="Nombre de la moneda")
    siglas = models.CharField(max_length=3, unique=True, verbose_name="Siglas (ISO)", 
                              help_text="Ej: USD, EUR, CAD, MXN")
    simbolo = models.CharField(max_length=5, verbose_name="Símbolo", 
                               help_text="Ej: $, €, ¥")
    flag = models.ImageField(
        upload_to='currencies/flags/',
        blank=True,
        null=True,
        verbose_name="Bandera",
        help_text="Bandera del país (opcional)"
    )
    
    # Conversión respecto a la moneda base
    conversion = models.DecimalField(
        max_digits=10, 
        decimal_places=4,
        verbose_name="Tasa de conversión",
        help_text="Ej: 1 USD = X esta moneda"
    )
    es_base = models.BooleanField(
        default=False, 
        verbose_name="¿Es moneda base?",
        help_text="Solo una moneda debe ser la base (normalmente USD)"
    )
    
    # Estado
    activo = models.BooleanField(default=True, verbose_name="Activo")
    
    # Auditoría
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Moneda"
        verbose_name_plural = "Monedas"
        ordering = ['-es_base', 'nombre']
    
    def save(self, *args, **kwargs):
        """Sobrescribimos save para asegurar que solo haya una moneda base"""
        if self.es_base:
            # Si esta moneda se está marcando como base, desmarcamos las demás
            Currency.objects.filter(es_base=True).update(es_base=False)
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.siglas} - {self.nombre} ({self.simbolo})"
    
    def convertir_precio(self, precio):
        """Convierte un precio de la moneda base a esta moneda"""
        if self.es_base:
            return precio
        return round(precio * self.conversion, 2)