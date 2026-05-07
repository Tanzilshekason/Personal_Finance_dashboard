from django.urls import path
from . import views

app_name = 'transactions'

urlpatterns = [
    # Transaction CRUD endpoints
    path('', views.TransactionListView.as_view(), name='transaction-list'),
    path('<int:pk>/', views.TransactionDetailView.as_view(), name='transaction-detail'),
    
    # Transfer between accounts
    path('transfer/', views.TransferView.as_view(), name='transfer'),
    
    # CSV export/import
    path('export/', views.TransactionExportView.as_view(), name='export'),
    path('import/', views.TransactionImportView.as_view(), name='import'),
]