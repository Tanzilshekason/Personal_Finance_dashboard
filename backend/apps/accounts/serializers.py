from decimal import Decimal
from rest_framework import serializers
from .models import Account


class AccountSerializer(serializers.ModelSerializer):
    """Serializer for Account model."""
    
    name = serializers.CharField(source='account_name', max_length=100)
    balance = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )
    initial_balance = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        write_only=True,
        required=False,
        min_value=Decimal('0.00')
    )
    
    class Meta:
        model = Account
        fields = [
            'id',
            'name',
            'account_type',
            'currency',
            'initial_balance',
            'balance',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'balance', 'created_at', 'updated_at']
    
    def validate_name(self, value):
        """Ensure account name is unique for the user."""
        user = self.context['request'].user
        if Account.objects.filter(user=user, account_name=value).exists():
            if self.instance is None or self.instance.account_name != value:
                raise serializers.ValidationError(
                    "You already have an account with this name."
                )
        return value
    
    def create(self, validated_data):
        """Create account with current user and initial balance."""
        initial_balance = validated_data.pop('initial_balance', 0)
        validated_data['user'] = self.context['request'].user
        account = super().create(validated_data)
        
        if initial_balance and initial_balance > 0:
            from apps.transactions.models import Transaction
            from django.utils import timezone
            Transaction.objects.create(
                user=account.user,
                account=account,
                amount=initial_balance,
                date=timezone.now().date(),
                category='Initial Balance',
                description='Initial Account Balance',
                transaction_type='INCOME'
            )
            
        return account



class AccountBalanceSerializer(serializers.Serializer):
    """Serializer for account balance response."""
    
    account_id = serializers.IntegerField()
    account_name = serializers.CharField()
    balance = serializers.DecimalField(max_digits=12, decimal_places=2)