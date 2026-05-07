from django.urls import path
from . import views

app_name = 'dashboard'

urlpatterns = [
    path('summary/', views.DashboardSummaryView.as_view(), name='summary'),
    path('category-spending/', views.CategorySpendingView.as_view(), name='category-spending'),
    path('income-expense-trend/', views.IncomeExpenseTrendView.as_view(), name='income-expense-trend'),
]