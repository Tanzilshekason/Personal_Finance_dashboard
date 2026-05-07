from django.urls import path
from .views import (
    AccountListView,
    AccountDetailView,
    AccountBalanceView
)

urlpatterns = [
    path('', AccountListView.as_view(), name='account-list'),
    path('<int:pk>/', AccountDetailView.as_view(), name='account-detail'),
    path('<int:pk>/balance/', AccountBalanceView.as_view(), name='account-balance'),
]