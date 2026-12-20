from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import User


class RolePermission(BasePermission):
    required_roles = ()
    message = "Votre rôle ne vous permet pas d'effectuer cette action."

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated):
            return False
        return is_admin(user) or user.role in self.required_roles


class IsAdminRole(RolePermission):
    required_roles = (User.Role.ADMIN)  # seul l'ADMIN (ou superuser) passe


class IsDemandeur(RolePermission):
    required_roles = (User.Role.DEMANDEUR,)


class IsPilote(RolePermission):
    required_roles = (User.Role.PILOTE,)


class IsValideur(RolePermission):
    required_roles = (User.Role.VALIDEUR,)


class IsExecutant(RolePermission):
    required_roles = (User.Role.EXECUTANT,)


class IsAdminOrReadOnly(BasePermission):
    """Lecture pour tout utilisateur connecté ; écriture réservée à l'ADMIN"""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return is_admin(request.user)