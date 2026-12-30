from rest_framework.permissions import BasePermission


class IsSuperUser(BasePermission):

    message = "Accès réservé au superutilisateur."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_superuser
            and not user.must_change_password
        )


class PasswordChangeCompleted(BasePermission):
    message = "Veuillez d'abord modifier votre mot de passe."

    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and not user.must_change_password
