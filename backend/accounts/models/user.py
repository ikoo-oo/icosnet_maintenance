from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
   

    email = models.EmailField(unique=True)

    departement = models.CharField(max_length=50, blank=True, null=True)

    # Habilitations : qui peut être désigné dans chaque fonction.
    can_be_pilote = models.BooleanField(default=False)
    can_be_valideur = models.BooleanField(default=False)
    can_be_executant = models.BooleanField(default=False)

    must_change_password = models.BooleanField(default=False)
    failed_login_attempts = models.PositiveSmallIntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        habilitations = [
            label
            for flag, label in (
                (self.can_be_pilote, "pilote"),
                (self.can_be_valideur, "valideur"),
                (self.can_be_executant, "exécutant"),
            )
            if flag
        ]
        suffixe = ", ".join(habilitations) if habilitations else "aucune habilitation"
        return f"{self.username} ({suffixe})"
