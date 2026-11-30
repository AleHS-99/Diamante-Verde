from django.contrib import admin
from .models import Currency

@admin.register(Currency)
class CurrencyAdmin(admin.ModelAdmin):
    list_display = ('siglas', 'nombre', 'simbolo', 'conversion', 'es_base', 'activo')
    list_filter = ('es_base', 'activo')
    search_fields = ('nombre', 'siglas')
    list_editable = ('conversion', 'activo')
    readonly_fields = ('id', 'created_at', 'updated_at')
    
    fieldsets = (
        ('Información de la moneda', {
            'fields': ('siglas', 'nombre', 'simbolo', 'flag')
        }),
        ('Conversión y configuración', {
            'fields': ('conversion', 'es_base'),
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
    )
    
    def save_model(self, request, obj, form, change):
        """Verificar que solo una moneda base existe"""
        if obj.es_base:
            Currency.objects.filter(es_base=True).exclude(pk=obj.pk).update(es_base=False)
        super().save_model(request, obj, form, change)