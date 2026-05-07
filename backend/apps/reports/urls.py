from django.urls import path
from . import views

app_name = 'reports'

urlpatterns = [
    path('net-worth/', views.NetWorthView.as_view(), name='net-worth'),
    path('assets-liabilities/', views.AssetLiabilityListView.as_view(), name='asset-liability-list'),
    path('assets-liabilities/<int:pk>/', views.AssetLiabilityDetailView.as_view(), name='asset-liability-detail'),
    path('financial-report/', views.FinancialReportView.as_view(), name='financial-report'),
    path('tax-summary/', views.TaxSummaryView.as_view(), name='tax-summary'),
    path('budget-alerts/', views.BudgetAlertView.as_view(), name='budget-alerts'),
    path('monthly-cash-flow/', views.MonthlyCashFlowView.as_view(), name='monthly-cash-flow'),
]