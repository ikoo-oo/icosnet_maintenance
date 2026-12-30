from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.forms import UserChangeForm
from django.db import transaction

from .models import User
from .services import (
    generate_temporary_password,
    send_temporary_credentials,
)


class AdminUserCreationForm(forms.ModelForm):

    class Meta:
        model = User
        fields = (
            "username",
            "first_name",
            "last_name",
            "email",
            "departement",
            "can_be_pilote",
            "can_be_valideur",
            "can_be_executant",
            "is_active",
        )

    #fonction qui verifie si l'email exist deja.

    def clean_email(self):
        email = self.cleaned_data["email"]

        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError(
                "Cette adresse e-mail est déjà utilisée."
            )

        return email


class AdminUserChangeForm(UserChangeForm):

    class Meta:
        model = User
        fields = "__all__"


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    add_form = AdminUserCreationForm
    form = AdminUserChangeForm

    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "can_be_pilote",
        "can_be_valideur",
        "can_be_executant",
        "is_active",
        "is_staff",
        "is_superuser",
    )

    list_filter = (
        "can_be_pilote",
        "can_be_valideur",
        "can_be_executant",
        "is_active",
        "is_staff",
        "is_superuser",
    )

    search_fields = (
        "username",
        "email",
        "first_name",
        "last_name",
    )

    ordering = ("username",)

    add_fieldsets = (
        (
            "Informations du nouvel utilisateur",
            {
                "classes": ("wide",),
                "fields": (
                    "username",
                    "first_name",
                    "last_name",
                    "email",
                    "departement",
                    "can_be_pilote",
                    "can_be_valideur",
                    "can_be_executant",
                    "is_active",
                ),
            },
        ),
    )

    fieldsets = (
        (
            "Informations personnelles",
            {
                "fields": (
                    "username",
                    "password",
                    "first_name",
                    "last_name",
                    "email",
                    "departement",
                )
            },
        ),
        (
            "Habilitations",
            {
                "fields": (
                    "can_be_pilote",
                    "can_be_valideur",
                    "can_be_executant",
                )
            },
        ),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        (
            "Sécurité",
            {
                "fields": (
                    "must_change_password",
                    "failed_login_attempts",
                    "locked_until",
                )
            },
        ),
        (
            "Dates",
            {
                "fields": (
                    "last_login",
                    "date_joined",
                )
            },
        ),
    )

    @transaction.atomic
    def save_model(self, request, obj, form, change):

        if not change:
            # Générer le mot de passe temporaire
            temporary_password = generate_temporary_password()

            # Enregistrer uniquement son hash
            obj.set_password(temporary_password)

            # Forcer le changement au premier login
            obj.must_change_password = True
            obj.failed_login_attempts = 0
            obj.locked_until = None

            # Enregistrer le compte
            super().save_model(request, obj, form, change)

            # Envoyer les identifiants
            send_temporary_credentials(obj, temporary_password)

        else:
            # Une modification ne doit pas régénérer le mot de passe
            super().save_model(request, obj, form, change)
