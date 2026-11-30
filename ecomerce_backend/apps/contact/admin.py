from django.contrib import admin
from .models import ContactMessage

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('subject', 'name', 'email', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('name', 'email', 'subject', 'message')
    readonly_fields = ('id', 'created_at')
    list_editable = ('is_read',)
    
    fieldsets = (
        ('Información del mensaje', {
            'fields': ('name', 'email', 'phone', 'subject', 'message')
        }),
        ('Estado', {
            'fields': ('is_read',)
        }),
        ('Auditoría', {
            'fields': ('id', 'created_at'),
            'classes': ('collapse',)
        }),
    )