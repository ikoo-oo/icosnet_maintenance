from django.urls import path
from .dashboards.admin_dashboard import DashboardSummaryView
from .views import (
    UserPasswordChangeView,
    # PasswordResetRequestView,
    # PasswordResetConfirmView,
    UserDetailView,
    UserListCreateView,
    SelectableUsersView
)  

urlpatterns =[
path('dashboard/admin/', DashboardSummaryView.as_view(), name='admin'),
path('dashboard/user/', UserListCreateView.as_view(), name='user-list-create'),
path('dashboard/user-detail/<int:pk>/', UserDetailView.as_view(), name='user-detail'),
path('users/available/', SelectableUsersView.as_view(), name='users-available'),
path('user/change-password/', UserPasswordChangeView.as_view(), name='change-password'),
# path('password-reset/', PasswordResetRequestView.as_view(), name='password-reset'),
# path('password-reset/confirm/', PasswordResetConfirmView.as_view(), name='password-confirm'),
]