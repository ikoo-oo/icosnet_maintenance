

from django.contrib.auth import get_user_model
from django.db.models import Count
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from ..permissions import IsSuperUser

User = get_user_model()

HABILITATIONS = [
    ("can_be_pilote", "Pilote"),
    ("can_be_valideur", "Valideur"),
    ("can_be_executant", "Exécutant"),
]


def _user_field_names():
    return {field.name for field in User._meta.get_fields()}


def _roles_summary(fields):
    """Liste { value, label, count } selon le schéma disponible."""

    if all(name in fields for name, _ in HABILITATIONS):
        return [
            {
                "value": name,
                "label": label,
                "count": User.objects.filter(is_active=True, **{name: True}).count(),
            }
            for name, label in HABILITATIONS
        ]

    # Ancien schéma : champ unique `role`.
    if "role" in fields:
        rows = (
            User.objects.filter(is_active=True)
            .exclude(role__isnull=True)
            .exclude(role="")
            .values("role")
            .annotate(total=Count("id"))
            .order_by("role")
        )
        return [
            {
                "value": row["role"],
                "label": str(row["role"]).capitalize(),
                "count": row["total"],
            }
            for row in rows
        ]

    return []


class DashboardSummaryView(APIView):

    permission_classes = [IsAuthenticated, IsSuperUser]

    def get(self, request):
        fields = _user_field_names()

        return Response(
            {
                "total": User.objects.count(),
                "active": User.objects.filter(is_active=True).count(),
                "inactive": User.objects.filter(is_active=False).count(),
                "roles": _roles_summary(fields),
            }
        )