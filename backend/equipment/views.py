from rest_framework.generics import (
    GenericAPIView, ListCreateAPIView, RetrieveUpdateAPIView,
)
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsSuperUser, PasswordChangeCompleted
from .models import Equipment, TypeEquipment
from .serializers import EquipmentSerializer, TypeEquipmentSerializer


class AdminEcriture:
    """Lecture : utilisateurs connectés. Écriture : administrateur (RG10)."""

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated(), PasswordChangeCompleted()]
        return [IsSuperUser()]


class TypeListCreateView(AdminEcriture, ListCreateAPIView):
    queryset = TypeEquipment.objects.all()
    serializer_class = TypeEquipmentSerializer
    pagination_class = None


class TypeDetailView(AdminEcriture, RetrieveUpdateAPIView):
    queryset = TypeEquipment.objects.all()
    serializer_class = TypeEquipmentSerializer


class EquipmentListCreateView(AdminEcriture, ListCreateAPIView):
    serializer_class = EquipmentSerializer
    search_fields = ["nom", "emplacement"]
    filterset_fields = ["type", "type__categorie"]
    ordering_fields = ["nom", "emplacement"]

    def get_queryset(self):
        archives = (self.request.user.is_superuser
                    and self.request.query_params.get("archives") == "1")
        return Equipment.objects.filter(archive=archives).select_related("type")

    def perform_create(self, serializer):
        serializer.save(administrateur=self.request.user)


class EquipmentDetailView(AdminEcriture, RetrieveUpdateAPIView):
    serializer_class = EquipmentSerializer

    def get_queryset(self):
        queryset = Equipment.objects.select_related("type")
        # Seul l'admin voit et modifie les archives
        if not self.request.user.is_superuser:
            queryset = queryset.filter(archive=False)
        return queryset


class ArchiverView(GenericAPIView):
    queryset = Equipment.objects.filter(archive=False)
    permission_classes = [IsSuperUser]

    def post(self, request, pk):
        Equipment = self.get_object()
        if Equipment.maintenance_en_cours() and request.data.get("confirmer") is not True:
            return Response(
                {"detail": "Cet équipement est concerné par une maintenance "
                           "en cours. Confirmer l'archivage ?"},
                status=409,
            )
        Equipment.archive = True
        Equipment.save(update_fields=["archive"])
        return Response({"detail": "Équipement archivé."})
