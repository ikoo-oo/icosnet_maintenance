from django.urls import path

from . import views

urlpatterns = [
    path("types/", views.TypeListCreateView.as_view()),
    path("types/<int:pk>/", views.TypeDetailView.as_view()),
    path("", views.EquipmentListCreateView.as_view()),
    path("<int:pk>/", views.EquipmentDetailView.as_view()),
    path("<int:pk>/archiver/", views.ArchiverView.as_view()),
]
