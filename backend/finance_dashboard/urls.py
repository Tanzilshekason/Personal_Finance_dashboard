"""finance_dashboard URL Configuration"""

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.auth.urls')),
    path('api/accounts/', include('apps.accounts.urls')),
    path('api/transactions/', include('apps.transactions.urls')),
    path('api/dashboard/', include('apps.dashboard.urls')),
    path('api/budgets/', include('apps.budgets.urls')),
    path('api/reports/', include('apps.reports.urls')),
]