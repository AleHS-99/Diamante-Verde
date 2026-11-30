from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'phone', 'is_admin_negocio', 'is_staff', 'is_active')
    list_filter = ('is_admin_negocio', 'is_staff', 'is_active', 'date_joined')
    search_fields = ('username', 'email', 'phone', 'google_id')
    readonly_fields = ('id', 'last_login', 'date_joined', 'created_at', 'updated_at')
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Información adicional', {
            'fields': ('phone', 'google_id', 'is_admin_negocio')
        }),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Información adicional', {
            'fields': ('phone', 'email', 'is_admin_negocio')
        }),
    )