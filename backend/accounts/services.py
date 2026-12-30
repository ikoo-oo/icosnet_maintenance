import logging

from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db import transaction
from django.utils.crypto import get_random_string
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from .models import User

logger = logging.getLogger(__name__)


def generate_temporary_password():
    """Génère un mot de passe temporaire aléatoire."""
    return get_random_string(
        16,
        allowed_chars=(
            "abcdefghijklmnopqrstuvwxyz"
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
            "0123456789"
            "!@#$%&*"
        )
    )


def _habilitations_text(user):
    labels = []
    if user.can_be_pilote:
        labels.append("pilote")
    if user.can_be_valideur:
        labels.append("valideur")
    if user.can_be_executant:
        labels.append("exécutant")
    return ", ".join(labels) if labels else "aucune habilitation"


def send_temporary_credentials(user, temporary_password):
    """Envoie les identifiants temporaires par e-mail."""
    sent = send_mail(
        subject="[Maintenance ICOSNET] Votre compte",
        message=(
            f"Bonjour {user.first_name or user.username},\n\n"
            "Votre compte ICOSNET a été créé.\n\n"
            f"Identifiant : {user.username}\n"
            f"Mot de passe temporaire : {temporary_password}\n"
            f"Vos habilitations : {_habilitations_text(user)}\n\n"
            "Connectez-vous à l'application puis changez "
            "votre mot de passe."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )

    if sent != 1:
        raise RuntimeError("Impossible d'envoyer l'e-mail de création du compte.")


@transaction.atomic
def create_user_account(validated_data):
    
    temporary_password = generate_temporary_password()

    user = User.objects.create_user(
        password=temporary_password,
        must_change_password=True,
        **validated_data
    )

    def _send_credentials():
        try:
            send_temporary_credentials(user, temporary_password)
        except Exception:
            logger.exception(
                "Échec de l'envoi de l'e-mail de création à %s", user.email
            )

    transaction.on_commit(_send_credentials)

    return user


def deactivate_user_account(user):
    """Désactive un compte et informe l'utilisateur."""
    user.is_active = False
    user.save(update_fields=["is_active"])

    try:
        send_mail(
            subject="[Maintenance ICOSNET] Compte désactivé",
            message=(
                f"Bonjour {user.username},\n\n"
                "Votre compte ICOSNET a été désactivé "
                "par l'administrateur."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
    except Exception:
        logger.exception(
            "Échec de l'envoi de l'e-mail de désactivation à %s",
            user.email
        )


ACCOUNT_FIELDS = {
    "username": "Identifiant",
    "email": "E-mail",
    "first_name": "Prénom",
    "last_name": "Nom",
    "departement": "Département",
    "can_be_pilote": "Habilitation pilote",
    "can_be_valideur": "Habilitation valideur",
    "can_be_executant": "Habilitation exécutant",
}

#Informe l'utilisateur des informations modifiées par l'administrateur
def send_account_updated_email(user, changed_fields):
    
    lines = []
    for field in changed_fields:
        value = getattr(user, field)
        if isinstance(value, bool):
            value = "oui" if value else "non"
        lines.append(f"- {ACCOUNT_FIELDS[field]} : {value or '(vide)'}")

    try:
        send_mail(
            subject="[Maintenance ICOSNET] Compte modifié",
            message=(
                f"Bonjour {user.first_name or user.username},\n\n"
                "L'administrateur a modifié votre compte. "
                "Voici vos nouvelles informations :\n\n"
                + "\n".join(lines)
                + "\n\nVotre mot de passe n'a pas changé."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
    except Exception:
        logger.exception("Échec de l'envoi de l'e-mail de modification à %s", user.email)

# def send_password_reset_email(user):
#     """Envoie un lien de réinitialisation du mot de passe."""
#     uid = urlsafe_base64_encode(force_bytes(user.pk))
#     token = default_token_generator.make_token(user)

#     reset_link = (
#         f"{settings.FRONTEND_URL}/reset-password/"
#         f"?uid={uid}&token={token}"
#     )

#     send_mail(
#         subject="[Maintenance ICOSNET] Réinitialisation du mot de passe",
#         message=(
#             f"Bonjour {user.first_name or user.username},\n\n"
#             "Vous avez demandé la réinitialisation de votre mot de passe.\n\n"
#             f"Voici votre lien : {reset_link}\n\n"
#             "Si vous n'êtes pas à l'origine de cette demande, "
#             "ignorez cet e-mail."
#         ),
#         from_email=settings.DEFAULT_FROM_EMAIL,
#         recipient_list=[user.email],
#         fail_silently=False,
#     )