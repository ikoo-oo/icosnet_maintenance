from rest_framework import serializers

from .models import Equipment, TypeEquipment


class TypeEquipmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TypeEquipment
        fields = ["id", "libelle", "categorie", "description"]


class EquipmentSerializer(serializers.ModelSerializer):
    type_libelle = serializers.CharField(source="type.libelle", read_only=True)
    categorie = serializers.CharField(source="type.categorie", read_only=True)

    class Meta:
        model = Equipment
        fields = ["id", "nom", "type", "type_libelle", "categorie",
                  "emplacement", "description", "archive"]
        read_only_fields = ["archive"]
