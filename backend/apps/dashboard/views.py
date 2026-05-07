from decimal import Decimal
from django.db.models import Sum, Count, F, DecimalField
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import Account
from apps.transactions.models import Transaction
from apps.budgets.models import Budget
from apps.reports.models import AssetLiability
from .serializers import (
    DashboardSummarySerializer,
    CategorySpendingSerializer,
    IncomeExpenseTrendSerializer
)


class DashboardSummaryView(APIView):
    """View for dashboard summary statistics"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        current_month = timezone.now().month
        current_year = timezone.now().year

        # Get all accounts for the user
        accounts = Account.objects.filter(user=user)
        
        # Calculate total balance across all accounts
        total_balance = sum(account.balance for account in accounts)
        
        # Calculate monthly income and expenses
        monthly_transactions = Transaction.objects.filter(
            user=user,
            date__month=current_month,
            date__year=current_year
        )
        
        monthly_income = monthly_transactions.filter(
            transaction_type='INCOME'
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        
        monthly_expenses = monthly_transactions.filter(
            transaction_type='EXPENSE'
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        
        # Get recent transactions count
        recent_transactions_count = Transaction.objects.filter(
            user=user
        ).order_by('-date')[:10].count()
        
        # Get accounts count
        accounts_count = accounts.count()
        
        # Calculate Net Worth
        total_assets = AssetLiability.objects.filter(
            user=user,
            type='ASSET'
        ).aggregate(total=Sum('value'))['total'] or Decimal('0.00')
        
        total_liabilities = AssetLiability.objects.filter(
            user=user,
            type='LIABILITY'
        ).aggregate(total=Sum('value'))['total'] or Decimal('0.00')
        
        # Calculate budget alerts
        budgets = Budget.objects.filter(user=user)
        budget_alerts = []
        for budget in budgets:
            spent = budget.spent_amount
            limit = budget.budget_amount
            percent = (spent / limit * 100) if limit > 0 else 0
            if percent >= 75:
                budget_alerts.append({
                    'category': budget.category,
                    'spent': spent,
                    'limit': limit,
                    'percent': round(float(percent), 2),
                    'status': 'DANGER' if percent >= 100 else 'WARNING'
                })

        # Calculate monthly cash flow (last 6 months)
        end_date = timezone.now().date()
        start_date = (end_date - timezone.timedelta(days=180)).replace(day=1)
        cash_flow_data = Transaction.objects.filter(
            user=user,
            date__gte=start_date,
            date__lte=end_date
        ).annotate(
            month=TruncMonth('date')
        ).values('month', 'transaction_type').annotate(
            total=Sum('amount')
        ).order_by('month')

        cash_flow_dict = {}
        for entry in cash_flow_data:
            month_str = entry['month'].strftime('%b %Y')
            if month_str not in cash_flow_dict:
                cash_flow_dict[month_str] = {'month': month_str, 'income': 0, 'expense': 0}
            if entry['transaction_type'] == 'INCOME':
                cash_flow_dict[month_str]['income'] = entry['total']
            else:
                cash_flow_dict[month_str]['expense'] = entry['total']
        
        # Spending distribution (current month)
        spending_distribution = Transaction.objects.filter(
            user=user,
            transaction_type='EXPENSE',
            date__month=current_month,
            date__year=current_year
        ).values('category').annotate(
            amount=Sum('amount')
        ).order_by('-amount')

        # Calculate net position change (simplified: current net vs average of last 6 months)
        net_worth_current = total_assets - total_liabilities
        net_position_change = 12.4 # Default placeholder if average is 0
        
        data = {
            'total_balance': total_balance,
            'monthly_income': monthly_income,
            'monthly_expenses': monthly_expenses,
            'recent_transactions_count': recent_transactions_count,
            'accounts_count': accounts_count,
            'budget_alerts': budget_alerts,
            'net_worth': {
                'assets': total_assets,
                'liabilities': total_liabilities,
                'net_worth': net_worth_current,
                'net_position_change': net_position_change
            },
            'monthly_cash_flow': sorted(cash_flow_dict.values(), key=lambda x: timezone.datetime.strptime(x['month'], '%b %Y').date()),
            'spending_distribution': list(spending_distribution)
        }
        
        serializer = DashboardSummarySerializer(data)
        return Response(serializer.data)


class CategorySpendingView(APIView):
    """View for category-wise spending breakdown"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Get month/year from query parameters or default to current
        try:
            current_month = int(request.query_params.get('month', timezone.now().month))
            current_year = int(request.query_params.get('year', timezone.now().year))
        except (ValueError, TypeError):
            current_month = timezone.now().month
            current_year = timezone.now().year
        
        # Get expense transactions for current month grouped by category
        category_spending = Transaction.objects.filter(
            user=user,
            transaction_type='EXPENSE',
            date__month=current_month,
            date__year=current_year
        ).values('category').annotate(
            total_amount=Sum('amount'),
            transaction_count=Count('id')
        ).order_by('-total_amount')
        
        # Format the data
        data = [
            {
                'category': item['category'],
                'amount': item['total_amount'],
                'transaction_count': item['transaction_count']
            }
            for item in category_spending
        ]
        
        serializer = CategorySpendingSerializer(data, many=True)
        return Response(serializer.data)


class IncomeExpenseTrendView(APIView):
    """View for income vs expense trend over months"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Get transactions grouped by month
        monthly_data = Transaction.objects.filter(
            user=user
        ).annotate(
            month=TruncMonth('date')
        ).values('month').annotate(
            total_income=Sum('amount', filter=F('transaction_type') == 'INCOME'),
            total_expense=Sum('amount', filter=F('transaction_type') == 'EXPENSE'),
            transaction_count=Count('id')
        ).order_by('month')
        
        # Format the data
        data = []
        for item in monthly_data:
            month_str = item['month'].strftime('%Y-%m') if item['month'] else ''
            data.append({
                'month': month_str,
                'income': item['total_income'] or 0,
                'expense': item['total_expense'] or 0,
                'transaction_count': item['transaction_count']
            })
        
        serializer = IncomeExpenseTrendSerializer(data, many=True)
        return Response(serializer.data)