from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Administrateur"
        DEMANDEUR = "DEMANDEUR", "Demandeur"
        PILOTE = "PILOTE", "Pilote"
        VALIDEUR = "VALIDEUR", "Valideur"
        EXECUTANT = "EXECUTANT", "Executant"

    role = models.CharField(
        max_length=20, choices=Role.choices, default=Role.DEMANDEUR)
    email = models.EmailField(unique=True)
    departement = models.CharField(max_length=20)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
