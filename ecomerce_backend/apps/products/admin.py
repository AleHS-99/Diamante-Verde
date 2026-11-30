from django.contrib import admin
from .models import Category, Product, ProductImage

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 3
    fields = ('imagen', 'orden')
    max_num = 10

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('nombre_es', 'nombre_en', 'activo', 'created_at')
    list_filter = ('activo', 'created_at')
    search_fields = ('nombre_es', 'nombre_en', 'desc_es', 'desc_en')
    list_editable = ('activo',)
    readonly_fields = ('id', 'created_at', 'updated_at')
    
    fieldsets =(
        ('Información básica',{
            'fields':('nombre_es', 'nombre_en', 'desc_es', 'desc_en')    
        }),
        ('Imagen principal', {
            'fields': ('img_portada',)
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
    )

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('nombre_es', 'precio_base', 'precio_actual', 'esta_en_oferta', 'activo', 'created_at')
    list_filter = ('activo', 'categorias', 'created_at')
    search_fields = ('nombre_es', 'nombre_en', 'descripcion_es', 'descripcion_en')
    list_editable = ('activo',)
    readonly_fields = ('id', 'created_at', 'updated_at')
    filter_horizontal = ('categorias',)
    inlines = [ProductImageInline]
    
    fieldsets = (
        ('Información básica', {
            'fields': ('nombre_es', 'nombre_en', 'descripcion_es', 'descripcion_en')
        }),
        ('Precios', {
            'fields': ('precio_base', 'precio_rebajado')
        }),
        ('Oferta (opcional)', {
            'fields': ('oferta_inicio', 'oferta_fin'),
            'classes': ('collapse',)
        }),
        ('Imagen principal', {
            'fields': ('img_portada',)
        }),
        ('Categorías y estado', {
            'fields': ('categorias', 'activo')
        }),
    )
    
    def precio_actual(self, obj):
        return obj.precio_actual()
    precio_actual.short_description = 'Precio actual'
    
    def esta_en_oferta(self, obj):
        return obj.esta_en_oferta()
    esta_en_oferta.boolean = True
    esta_en_oferta.short_description = 'En oferta'