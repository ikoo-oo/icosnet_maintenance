import logging

from django.contrib.auth import get_user_model, password_validation
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .login_protection import authenticate_with_lockout
from .services import (
    create_user_account,
    # send_password_reset_email,
)

User = get_user_model()

HABILITATION_FIELDS = ("can_be_pilote", "can_be_valideur", "can_be_executant")


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        user = authenticate_with_lockout(
            attrs[self.username_field], attrs["password"]
        )
        refresh = self.get_token(user)

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "can_be_pilote": user.can_be_pilote,
                "can_be_valideur": user.can_be_valideur,
                "can_be_executant": user.can_be_executant,
                "is_superuser": user.is_superuser,
                "must_change_password": user.must_change_password,
            },
        }


# creation d'un utilisateur
class UserCreateSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = (
            "username",
            "first_name",
            "last_name",
            "email",
            "departement",
            *HABILITATION_FIELDS,
        )

    def create(self, validated_data):
        return create_user_account(validated_data)


# mettre a jour les utilisateurs
class UserUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "departement",
            *HABILITATION_FIELDS,
            "is_active",
        ]
        read_only_fields = ["id"]

    def validate_is_active(self, value):
        request = self.context.get("request")
        if not value and request and self.instance == request.user:
            raise serializers.ValidationError(
                "Vous ne pouvez pas désactiver votre propre compte."
            )
        if (
            not value
            and self.instance
            and self.instance.is_superuser
            and User.objects.filter(is_superuser=True, is_active=True).count() <= 1
        ):
            raise serializers.ValidationError(
                "Impossible de désactiver le dernier superutilisateur."
            )
        return value


# afficher les utilisateurs
class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "departement",
            *HABILITATION_FIELDS,
            "is_active",
            "date_joined",
        ]
        read_only_fields = fields


# utilisateurs sélectionnables dans les formulaires (pilote, valideur, exécutant)
class SelectableUserSerializer(serializers.ModelSerializer):
    """Champs minimaux : pas d'email, pas de données sensibles."""

    class Meta:
        model = User
        fields = ("id", "username", "first_name", "last_name", "departement")
        read_only_fields = fields


# changer le mot de passe
class UserPasswordChangeSerializer(serializers.Serializer):

    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError(
                "Le mot de passe actuel est incorrect."
            )
        return value

    def validate_new_password(self, value):
        user = self.context["request"].user
        password_validation.validate_password(value, user)
        return value

    def validate(self, attrs):
        if attrs["current_password"] == attrs["new_password"]:
            raise serializers.ValidationError({
                "new_password": (
                    "Le nouveau mot de passe doit être différent "
                    "de l'ancien."
                )
            })
        return attrs

    def save(self):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.must_change_password = False
        user.failed_login_attempts = 0
        user.locked_until = None
        user.save(update_fields=[
            "password",
            "must_change_password",
            "failed_login_attempts",
            "locked_until",
        ])
        return user


# demande de reinitialisation du mot de passe oublie
# class PasswordResetRequestSerializer(serializers.Serializer):

#     email = serializers.EmailField()

#     def save(self):
#         user = User.objects.filter(
#             email__iexact=self.validated_data["email"],
#             is_active=True
#         ).first()

#         if user:
#             try:
#                 send_password_reset_email(user)
#             except Exception:
#                 logging.getLogger(__name__).exception(
#                     "Password reset email sending failed."
#                 )


# # confirmation
# class PasswordResetConfirmSerializer(serializers.Serializer):

#     uid = serializers.CharField()
#     token = serializers.CharField()
#     new_password = serializers.CharField(write_only=True)

#     def validate_new_password(self, value):
#         password_validation.validate_password(value)
#         return value

#     def validate(self, attrs):
#         try:
#             uid = force_str(urlsafe_base64_decode(attrs["uid"]))
#             user = User.objects.get(pk=uid)
#         except (
#             ValueError,
#             TypeError,
#             OverflowError,
#             UnicodeDecodeError,
#             User.DoesNotExist,
#         ):
#             raise serializers.ValidationError(
#                 "Lien de réinitialisation invalide ou expiré."
#             )

#         if not user.is_active:
#             raise serializers.ValidationError("Ce compte est désactivé.")

#         if not default_token_generator.check_token(user, attrs["token"]):
#             raise serializers.ValidationError(
#                 "Lien de réinitialisation invalide ou expiré."
#             )

#         attrs["user"] = user
#         return attrs

#     def save(self):
#         user = self.validated_data["user"]
#         user.set_password(self.validated_data["new_password"])
#         user.must_change_password = False
#         user.failed_login_attempts = 0
#         user.locked_until = None
#         user.save(update_fields=[
#             "password",
#             "must_change_password",
#             "failed_login_attempts",
#             "locked_until",
#         ])
#         return user