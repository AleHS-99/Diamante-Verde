from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings
from .models import Order
import html

@receiver(post_save, sender=Order)
def send_order_notification(sender, instance, created, **kwargs):
    """Enviar correo de notificación cuando se crea un nuevo pedido"""
    if not created:
        return
    
    # Decodificar correctamente el texto (manejar tildes)
    usuario_texto = ''
    if instance.user:
        usuario_texto = f'Usuario registrado: {instance.user.username}'
    else:
        usuario_texto = 'Compra anónima'
    
    # Construir el cuerpo del correo con UTF-8 explícito
    email_body = f"""
        ¡NUEVO PEDIDO RECIBIDO!

        --- INFORMACIÓN DEL PEDIDO ---
        Número de Pedido: {instance.order_number}
        Estado: {instance.get_status_display()}
        Fecha: {instance.created_at.strftime('%d/%m/%Y %H:%M:%S')}

        --- DATOS DEL CLIENTE ---
        Nombre: {instance.customer_name}
        Teléfono: {instance.customer_phone}
        Dirección: {instance.address}
        Notas: {instance.notes if instance.notes else 'Ninguna'}
        {usuario_texto}


        --- TOTALES ---
        Subtotal: ${instance.subtotal}
        TOTAL: ${instance.total}
        Moneda: USD

        --- ENLACES RÁPIDOS ---
        Ver pedido en admin: {settings.BASE_URL}/admin/orders/order/{instance.id}/change/

        ---
        Este es un mensaje automático generado por el sistema.
    """
    
    # Enviar correo a todos los emails configurados
    if settings.TIENDA_EMAILS:
        send_mail(
            subject=f"[Pedido Nuevo] {instance.order_number} - {instance.customer_name}",
            message=email_body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=settings.TIENDA_EMAILS,
            fail_silently=False,
            html_message=None,  # Por ahora solo texto plano
        )