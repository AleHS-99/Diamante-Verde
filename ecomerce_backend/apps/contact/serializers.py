from rest_framework import serializers
from .models import ContactMessage

class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'phone', 'subject', 'message', 'created_at']
        read_only_fields = ['id', 'created_at']

class CreateContactSerializer(serializers.Serializer):
    """Serializer para crear un mensaje de contacto (validación)"""
    name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=17, required=False, allow_blank=True)
    subject = serializers.CharField(max_length=200)
    message = serializers.CharField()