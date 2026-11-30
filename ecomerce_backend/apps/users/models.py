from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
import uuid

class User(AbstractUser):
    """Modelo de Usuario extendido para el ecommerce"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    email = models.EmailField(unique=True, verbose_name="Correo electrónico")
    
    # Campos adicionales
    phone_regex = RegexValidator(
        regex=r'^\+?1?\d{9,15}$',
        message="El número de teléfono debe estar en formato internacional. Ej: +123456789"
    )
    phone = models.CharField(
        validators=[phone_regex],
        max_length=17,
        blank=True,
        null=True,
        verbose_name="Teléfono"
    )
    
    # Google authentication
    google_id = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        unique=True,
        verbose_name="Google ID",
        help_text="ID de Google para login social"
    )
    
    # Rol de administrador (ya existe 'is_staff' e 'is_superuser' en AbstractUser)
    # Pero añadimos un campo más explícito para el admin del negocio
    is_admin_negocio = models.BooleanField(
        default=False,
        verbose_name="¿Es administrador del negocio?",
        help_text="Puede gestionar productos, pedidos, monedas, etc."
    )
    
    # Auditoría
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"
        ordering = ['-date_joined']
    
    def __str__(self):
        return f"{self.username} - {self.email}"
    
    @property
    def is_admin_business(self):
        """Propiedad para verificar si es admin del negocio"""
        return self.is_admin_negocio or self.is_staff or self.is_superuser