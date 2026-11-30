from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.core.mail import send_mail
from django.conf import settings
from .models import ContactMessage
from .serializers import CreateContactSerializer, ContactMessageSerializer

class ContactView(APIView):
    """Vista para enviar mensajes de contacto"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = CreateContactSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        data = serializer.validated_data
        
        # Guardar mensaje en la base de datos (opcional)
        contact_message = ContactMessage.objects.create(
            name=data['name'],
            email=data['email'],
            phone=data.get('phone', ''),
            subject=data['subject'],
            message=data['message']
        )
        
        # Construir el cuerpo del correo
        email_body = f"""
Nuevo mensaje de contacto recibido:

--- DATOS DEL REMITENTE ---
Nombre: {data['name']}
Email: {data['email']}
Teléfono: {data.get('phone', 'No especificado')}

--- MENSAJE ---
Asunto: {data['subject']}
Mensaje:
{data['message']}

--- METADATOS ---
Enviado desde: {request.META.get('HTTP_REFERER', 'Web')}
IP: {request.META.get('REMOTE_ADDR', 'Desconocida')}
Fecha/Hora: {contact_message.created_at.strftime('%d/%m/%Y %H:%M:%S')}
        """
        
        # Enviar correo a todos los emails configurados
        if settings.TIENDA_EMAILS:
            send_mail(
                subject=f"[Contacto Tienda] {data['subject']} - {data['name']}",
                message=email_body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=settings.TIENDA_EMAILS,
                fail_silently=False,
            )
        
        # Respuesta exitosa
        return Response({
            'success': True,
            'message': 'Mensaje enviado correctamente. Te responderemos a la brevedad.'
        }, status=status.HTTP_200_OK)

class ContactMessageListView(APIView):
    """Vista para listar mensajes de contacto (solo admin)"""
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        messages = ContactMessage.objects.all()
        serializer = ContactMessageSerializer(messages, many=True)
        return Response(serializer.data)