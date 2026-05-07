from decimal import Decimal
from django.db.models import Sum
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.transactions.models import Transaction
from .models import Budget
from .serializers import BudgetSerializer


class BudgetListView(generics.ListCreateAPIView):
    """View for listing and creating budgets"""
    serializer_class = BudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Budget.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Ensure unique category per user
        user = self.request.user
        category = serializer.validated_data.get('category')
        
        # Check if budget already exists for this category
        existing = Budget.objects.filter(
            user=user,
            category=category
        ).exists()
        
        if existing:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({'category': 'Budget already exists for this category.'})
        
        serializer.save(user=user)


class BudgetDetailView(generics.RetrieveUpdateDestroyAPIView):
    """View for retrieving, updating, and deleting individual budgets"""
    serializer_class = BudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Budget.objects.filter(user=self.request.user)


class BudgetAlertView(APIView):
    """View to check budget alerts for all categories"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        current_month = timezone.now().month
        current_year = timezone.now().year
        
        # Get all budgets
        budgets = Budget.objects.filter(
            user=user
        )
        
        # Calculate spent amount for each budget category
        alerts = []
        for budget in budgets:
            # Get total spent for this category in current month
            spent = Transaction.objects.filter(
                user=user,
                category=budget.category,
                transaction_type='EXPENSE',
                date__month=current_month,
                date__year=current_year
            ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
            
            remaining = budget.budget_amount - spent
            percentage = (spent / budget.budget_amount * 100) if budget.budget_amount > 0 else 0
            
            alerts.append({
                'category': budget.category,
                'budget_amount': budget.budget_amount,
                'spent_amount': spent,
                'remaining_amount': remaining,
                'percentage_used': round(percentage, 2),
                'alert_exceeded': spent > budget.budget_amount,
                'budget_id': budget.id
            })
        
        return Response(alerts)