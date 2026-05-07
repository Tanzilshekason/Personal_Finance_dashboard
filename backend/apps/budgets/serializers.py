from decimal import Decimal
from rest_framework import serializers
from .models import Budget


class BudgetSerializer(serializers.ModelSerializer):
    """Serializer for Budget model."""
    
    budget_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        min_value=Decimal('0.01')
    )
    category = serializers.CharField(max_length=100)
    spent_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )
    remaining_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )
    alert_exceeded = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Budget
        fields = [
            'id',
            'category',
            'budget_amount',
            'period',
            'spent_amount',
            'remaining_amount',
            'alert_exceeded',
            'created_at',
            'updated_at'
        ]
        read_only_fields = [
            'id', 'spent_amount', 'remaining_amount', 
            'alert_exceeded', 'created_at', 'updated_at'
        ]
    
    def validate_budget_amount(self, value):
        """Ensure budget amount is positive."""
        if value <= 0:
            raise serializers.ValidationError(
                'Budget amount must be greater than zero.'
            )
        return value
    
    def validate_category(self, value):
        """Ensure category is unique for the user."""
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            user = request.user
            if Budget.objects.filter(user=user, category=value).exists():
                if self.instance is None or self.instance.category != value:
                    raise serializers.ValidationError(
                        'You already have a budget for this category.'
                    )
        return value
    
    def create(self, validated_data):
        """Create budget with current user."""
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)