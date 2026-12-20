from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from audit.services import tracer

from .models import User
from .permissions import IsAdminRole
from .serializers import (
    ChangePasswordSerializer,
    UserCreateSerializer,
    UserSerializer,
    UserUpdateSerializer,
)


class UserViewSet(viewsets.ModelViewSet):
    """Gestion des comptes et des rôles — réservée à l'ADMIN (RG03)."""

    queryset = User.objects.all().order_by("id")
    permission_classes = [IsAdminRole]
    filterset_fields = ["role", "is_active"]
    search_fields = ["username", "first_name", "last_name", "email"]
    ordering_fields = ["id", "username", "date_joined"]

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        if self.action in ("update", "partial_update"):
            return UserUpdateSerializer
        return UserSerializer

    def perform_create(self, serializer):
        user = serializer.save()
        tracer(
            self.request.user, "CREATION_COMPTE", "Utilisateur", user.id,
            f"Compte {user.username} créé avec le rôle {user.get_role_display()}.",
        )

    def perform_update(self, serializer):
        user = serializer.save()
        tracer(self.request.user, "MODIFICATION_COMPTE", "Utilisateur", user.id,
               f"Compte {user.username} modifié.")

    def destroy(self, request, *args, **kwargs):
        return Response(
            {"detail": "Suppression interdite (RG05) : désactivez le compte via /deactivate/."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    @action(detail=True, methods=["post"])
    def activate(self, request, pk=None):
        user = self.get_object()
        user.is_active = True
        user.save(update_fields=["is_active"])
        tracer(request.user, "ACTIVATION_COMPTE", "Utilisateur", user.id)
        return Response(UserSerializer(user).data)

    @action(detail=True, methods=["post"])
    def deactivate(self, request, pk=None):
        user = self.get_object()
        if user == request.user:
            return Response(
                {"detail": "Vous ne pouvez pas désactiver votre propre compte."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.is_active = False
        user.save(update_fields=["is_active"])
        tracer(request.user, "DESACTIVATION_COMPTE", "Utilisateur", user.id)
        return Response(UserSerializer(user).data)


class MeView(APIView):
    """Profil de l'utilisateur connecté."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Mot de passe modifié avec succès."})