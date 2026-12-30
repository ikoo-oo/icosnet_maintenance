from rest_framework import serializers

from .models import Equipement, TypeEquipement


class TypeEquipementSerializer(serializers.ModelSerializer):
    class Meta:
        model = TypeEquipement
        fields = ["id", "libelle", "categorie", "description"]


class EquipementSerializer(serializers.ModelSerializer):
    type_libelle = serializers.CharField(source="type.libelle", read_only=True)
    categorie = serializers.CharField(source="type.categorie", read_only=True)

    class Meta:
        model = Equipement
        fields = ["id", "nom", "type", "type_libelle", "categorie",
                  "emplacement", "description", "archive"]
        read_only_fields = ["archive"]
