from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,)


path('api/token', TokenObtainPairView.as_view(), name="login"), # fournire endpoint de connexion
path('api/token/refresh', TokenRefreshView.as_view(), name="token_refresh"), # renouvler le token