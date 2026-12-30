from django.conf import settings
from django.db import models


class TypeEquipement(models.Model):
    class Categorie(models.TextChoices):
        SOFT = "SOFT", "Soft"
        HARD = "HARD", "Hard"

    libelle = models.CharField(max_length=80, unique=True)
    categorie = models.CharField(max_length=4, choices=Categorie.choices)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["libelle"]

    def __str__(self):
        return f"{self.libelle} ({self.categorie})"


class Equipement(models.Model):
    nom = models.CharField(max_length=120)
    # RG07 / RG08 : un type obligatoire, partagé par plusieurs équipements
    type = models.ForeignKey(
        TypeEquipement, on_delete=models.PROTECT, related_name="equipements"
    )
    emplacement = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    # RG11 : on archive, on ne supprime jamais
    archive = models.BooleanField(default=False)
    administrateur = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT,
        null=True, editable=False, related_name="equipements_geres",
    )

    class Meta:
        ordering = ["nom"]

    def __str__(self):
        return self.nom

    def maintenance_en_cours(self):
        """RG12. S'active quand DemandeMaintenance aura
        equipements = ManyToManyField(Equipement, related_name="demandes")."""
        demandes = getattr(self, "demandes", None)
        if demandes is None:
            return False
        return demandes.filter(statut__in=["SOUMISE", "ACCEPTEE"]).exists()
