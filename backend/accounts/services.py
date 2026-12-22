from django.utils.crypto import get_random_string
from .models import User
from django.core.mail import send_email

def create_user_account(validated_data):
    #genére un mot de passe tomporaire
    user_password = get_random_string(12)

    #creé un utilisateur
    user= User.objects.create_user(
        password = user_password,
        username = validated_data['username'],
        email = validated_data['email'],
        first_name = validated_data['first_name'],
        last_name = validated_data['last_name'],
        role = validated_data['role'],
        departement = validated_data['departement']
    )
    def update_user_account(user, validated_data):
        for attr, value in validated_data.items():
            setattr(user, attr, value)
        user.save()
        return user

def deactivate_user_account(user):
    
    user.is_active = False
    user.save()
    

    #le format de mail envoyé a l'utilisateur
    send_mail(
            subject="[Maintenance ICOSNET] Votre compte",
            message=(
                f"Bonjour {user.first_name or user.username},\n\n"
                f"Votre compte a été créé.\n"
                f"Identifiant : {user.username}\n"
                f"Mot de passe temporaire : {user_password}\n"
                f"votre Rôle : {user.get_role_display()}\n\n"
                "Connectez-vous puis changez votre mot de passe "
                "(POST /api/accounts/me/change-password/)."
            ),
            from_email=None,  
            recipient_list=[user.email],
            fail_silently=True,
    )
    return user

