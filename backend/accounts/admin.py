from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class UtilisateurAdmin(UserAdmin):

    list_display = ["username", "email", "first_name", "last_name", "role", "departement", "is_active"]
    list_filter = ["role", "is_active", "departement"]
    
    # Ajout de 'departement' pour pouvoir le modifier dans l'admin
    fieldsets = UserAdmin.fieldsets + (
        ("Informations ICOSNET", {"fields": ("role", "departement")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Informations ICOSNET", {"fields": ("username", "email", "first_name", "last_name", "role", "departement", "is_active")}),
    )