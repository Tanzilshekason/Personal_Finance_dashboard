from rest_framework import serializers


class DashboardSummarySerializer(serializers.Serializer):
    """Serializer for dashboard summary data."""
    
    total_balance = serializers.DecimalField(max_digits=12, decimal_places=2)
    monthly_income = serializers.DecimalField(max_digits=12, decimal_places=2)
    monthly_expenses = serializers.DecimalField(max_digits=12, decimal_places=2)
    recent_transactions_count = serializers.IntegerField()
    accounts_count = serializers.IntegerField()
    
    # New fields
    budget_alerts = serializers.ListField(child=serializers.DictField(), required=False)
    net_worth = serializers.DictField(required=False)
    monthly_cash_flow = serializers.ListField(child=serializers.DictField(), required=False)
    spending_distribution = serializers.ListField(child=serializers.DictField(), required=False)


class CategorySpendingSerializer(serializers.Serializer):
    """Serializer for category-wise spending data."""
    
    category = serializers.CharField()
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    transaction_count = serializers.IntegerField()


class IncomeExpenseTrendSerializer(serializers.Serializer):
    """Serializer for income/expense trend data."""
    
    month = serializers.CharField()
    income = serializers.DecimalField(max_digits=12, decimal_places=2)
    expense = serializers.DecimalField(max_digits=12, decimal_places=2)
    transaction_count = serializers.IntegerField()