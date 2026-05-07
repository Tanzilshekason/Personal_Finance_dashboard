from decimal import Decimal
from rest_framework import serializers
from django.utils import timezone
from .models import Transaction
from apps.accounts.models import Account


class TransactionSerializer(serializers.ModelSerializer):
    """Serializer for Transaction model."""
    
    account_id = serializers.PrimaryKeyRelatedField(
        queryset=Account.objects.all(),
        source='account',
        write_only=True
    )
    account_name = serializers.CharField(
        source='account.account_name',
        read_only=True
    )
    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        min_value=Decimal('0.01')
    )
    category = serializers.CharField(max_length=100)
    description = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True
    )
    
    class Meta:
        model = Transaction
        fields = [
            'id',
            'account_id',
            'account_name',
            'amount',
            'date',
            'category',
            'description',
            'transaction_type',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def to_representation(self, instance):
        # Decode blob fields if they come as bytes from the database
        if isinstance(instance.amount, bytes):
            try:
                instance.amount = Decimal(instance.amount.decode('utf-8'))
            except (ValueError, Exception):
                pass
        if isinstance(instance.description, bytes):
            instance.description = instance.description.decode('utf-8')
        if hasattr(instance, 'account') and instance.account and isinstance(instance.account.account_name, bytes):
            instance.account.account_name = instance.account.account_name.decode('utf-8')
            
        return super().to_representation(instance)

    
    def validate(self, data):
        """Validate transaction data."""
        # Ensure date is not in the future (optional business rule)
        if data.get('date') and data['date'] > timezone.now().date():
            raise serializers.ValidationError({
                'date': 'Date cannot be in the future.'
            })
        
        # Ensure account belongs to the user
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            account = data.get('account')
            if account and account.user != request.user:
                raise serializers.ValidationError({
                    'account_id': 'Account does not belong to you.'
                })
        
        return data
    
    def create(self, validated_data):
        """Create transaction with current user."""
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class TransferSerializer(serializers.Serializer):
    """Serializer for transfer between accounts."""
    
    source_account_id = serializers.PrimaryKeyRelatedField(
        queryset=Account.objects.all(),
        source='source_account'
    )
    destination_account_id = serializers.PrimaryKeyRelatedField(
        queryset=Account.objects.all(),
        source='destination_account'
    )
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal('0.01'))
    date = serializers.DateField()
    description = serializers.CharField(required=False, default='Transfer')
    
    def validate(self, data):
        """Validate transfer data."""
        source_account = data.get('source_account')
        destination_account = data.get('destination_account')
        amount = data.get('amount')
        
        # Ensure accounts belong to the user
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            user = request.user
            if source_account.user != user:
                raise serializers.ValidationError({
                    'source_account_id': 'Source account does not belong to you.'
                })
            if destination_account.user != user:
                raise serializers.ValidationError({
                    'destination_account_id': 'Destination account does not belong to you.'
                })
        
        # Ensure source and destination are different
        if source_account == destination_account:
            raise serializers.ValidationError({
                'destination_account_id': 'Source and destination accounts must be different.'
            })
        
        # Check if source account has sufficient balance (optional)
        # This could be a business decision - whether to allow overdrafts
        if source_account.balance < amount:
            raise serializers.ValidationError({
                'amount': 'Insufficient balance in source account.'
            })
        
        return data