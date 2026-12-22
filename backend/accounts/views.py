# views.py
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import User
from .serializers import UserSerializer, UserUpdateSerializer
from .permissions import IsAdminRole
from .services import update_user_account, deactivate_user_account

class UserViewSet(viewsets.ModelViewSet):
    
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated, IsAdminRole] # Seul l'admin peut y accéder

    def get_serializer_class(self):
        
        if self.action in ['update', 'partial_update']:
            return UserUpdateSerializer
        return UserSerializer

    def perform_update(self, serializer):
        
        update_user_account(serializer.instance, serializer.validated_data)

    def perform_destroy(self, instance):
        """
        Intercepte la requête DELETE pour appeler notre service 
        de désactivation au lieu de supprimer de la base de données.
        """
        deactivate_user_account(instance)

    def destroy(self, request, *args, **kwargs):
        """Retourne une réponse personnalisée après désactivation"""
        instance = self.get_object()
        self.perform_destroy(instance)
        return Response(
            {"detail": f"L'utilisateur {instance.username} a été désactivé avec succès."},
            status=status.HTTP_200_OK
        )