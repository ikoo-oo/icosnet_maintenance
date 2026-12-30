from rest_framework.generics import (
    ListAPIView,
    ListCreateAPIView,
    RetrieveUpdateAPIView,
    GenericAPIView,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User
from .serializers import (
    SelectableUserSerializer,
    UserSerializer,
    UserCreateSerializer,
    UserUpdateSerializer,
    UserPasswordChangeSerializer,
    # PasswordResetRequestSerializer,
    # PasswordResetConfirmSerializer,
    CustomTokenObtainPairSerializer,
)
from .permissions import IsSuperUser, PasswordChangeCompleted
from .services import (
    deactivate_user_account,
    ACCOUNT_FIELDS,
    send_account_updated_email,)



class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


# ==================================
# LIST USERS / CREATE USER
# ==================================

class UserListCreateView(ListCreateAPIView):

    queryset = User.objects.all().order_by("-date_joined")

    permission_classes = [IsSuperUser]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return UserCreateSerializer
        return UserSerializer


# ==================================
# RETRIEVE / UPDATE USER
# ==================================

class UserDetailView(RetrieveUpdateAPIView):

    queryset = User.objects.all()

    permission_classes = [IsSuperUser]

    def get_serializer_class(self):
        if self.request.method in ["PUT", "PATCH"]:
            return UserUpdateSerializer
        return UserSerializer

    def perform_update(self, serializer):
        instance = serializer.instance
        was_active = instance.is_active
        # Valeurs avant modification
        old = {field: getattr(instance, field) for field in ACCOUNT_FIELDS}

        user = serializer.save()

        if was_active and not user.is_active:
            deactivate_user_account(user)
            return

        changed = [
            field for field in ACCOUNT_FIELDS
            if (old[field] or "") != (getattr(user, field) or "")
        ]
        if changed and user.is_active:
            send_account_updated_email(user, changed)


# ==================================
# USERS AVAILABLE FOR SELECTION
# ==================================

class SelectableUsersView(ListAPIView):

    serializer_class = SelectableUserSerializer
    permission_classes = [IsAuthenticated, PasswordChangeCompleted]

    FONCTION_TO_FIELD = {
        "pilote": "can_be_pilote",
        "valideur": "can_be_valideur",
        "executant": "can_be_executant",
    }

    def get_queryset(self):
        fonction = self.request.query_params.get("fonction")
        field = self.FONCTION_TO_FIELD.get(fonction)
        if field is None:
            return User.objects.none()
        return (
            User.objects.filter(is_active=True, **{field: True})
            .order_by("last_name", "first_name")
        )


# ==================================
# CHANGE PASSWORD
# ==================================

class UserPasswordChangeView(GenericAPIView):

    serializer_class = UserPasswordChangeSerializer

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"message": "Mot de passe modifié avec succès."},
            status=status.HTTP_200_OK
        )


# ==================================
# FORGOTTEN PASSWORD REQUEST
# ==================================

# class PasswordResetRequestView(GenericAPIView):

#     serializer_class = PasswordResetRequestSerializer

#     permission_classes = []

#     authentication_classes = []

#     def post(self, request):
#         serializer = self.get_serializer(data=request.data)
#         serializer.is_valid(raise_exception=True)
#         serializer.save()

#         return Response(
#             {
#                 "message": (
#                     "Si un compte actif correspond à cette adresse, "
#                     "un email de réinitialisation sera envoyé."
#                 )
#             },
#             status=status.HTTP_200_OK
#         )


# ==================================
# FORGOTTEN PASSWORD CONFIRMATION
# ==================================

# class PasswordResetConfirmView(GenericAPIView):

#     serializer_class = PasswordResetConfirmSerializer

#     permission_classes = []

#     authentication_classes = []

#     def post(self, request):
#         serializer = self.get_serializer(data=request.data)
#         serializer.is_valid(raise_exception=True)
#         serializer.save()

#         return Response(
#             {"message": "Votre mot de passe a été réinitialisé avec succès."},
#             status=status.HTTP_200_OK
#         )
