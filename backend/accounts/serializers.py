from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.conf import settings
from django.utils.crypto import get_random_string
from rest_framework import serializers
from .models import User

class UserMiniSerializer(serializers.ModelSerializer):
    """Représentation compacte d'un utilisateur, imbriquée dans les autres apps."""
    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "role", "departement"] 

class UserSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source="get_role_display", read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "first_name", "last_name", "email",
            "role", "role_display", "departement", "is_active", "is_superuser", "date_joined",
        ]
        read_only_fields = ["id", "is_superuser", "date_joined"]

class UserCreateSerializer(serializers.ModelSerializer):
    """Création d'un compte par l'ADMIN : mot de passe temporaire envoyé par e-mail."""
    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "email", "role", "departement"]

    def create(self, validated_data):
        mot_de_passe = get_random_string(12)
        user = User.objects.create_user(password=mot_de_passe, **validated_data)
        
        # Implémentation de l'envoi d'e-mail (Conformément au document et RG)
        subject = "Vos identifiants de connexion - Application de Maintenance ICOSNET"
        message = (
            f"Bonjour {user.first_name} {user.last_name},\n\n"
            f"Votre compte a été créé sur l'application de gestion des maintenances.\n"
            f"Voici vos identifiants de connexion :\n"
            f"Identifiant : {user.username}\n"
            f"Mot de passe temporaire : {mot_de_passe}\n\n"
            f"Merci de le changer lors de votre première connexion.\n"
            f"Cordialement,\nL'équipe ICOSNET."
        )
        # Envoi du mail (fail_silently=True évite de planter l'API si le serveur mail est down)
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=True)
        
        return user

class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["first_name", "last_name", "email", "role", "departement"]

class ChangePasswordSerializer(serializers.Serializer):
    ancien_mot_de_passe = serializers.CharField(write_only=True)
    nouveau_mot_de_passe = serializers.CharField(write_only=True, min_length=8)

    def validate_ancien_mot_de_passe(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Mot de passe actuel incorrect.")
        return value

    def validate_nouveau_mot_de_passe(self, value):
        user = self.context["request"].user
        try:
            validate_password(value, user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    def save(self, **kwargs):
        user = self.context["request"].user
        user.set_password(self.validated_data["nouveau_mot_de_passe"])
        user.save()
        return user