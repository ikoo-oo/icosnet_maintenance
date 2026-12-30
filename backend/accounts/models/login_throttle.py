from django.db import models

#Compteur d'échecs pour les identifiants qui ne correspondent à aucun compte
class LoginThrottle(models.Model):

    # Empreinte de l'identifiant saisi (jamais la valeur en clair).
    identifier = models.CharField(max_length=64, unique=True)
    failed_login_attempts = models.PositiveSmallIntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.identifier[:12]} ({self.failed_login_attempts})"
