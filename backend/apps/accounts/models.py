from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _

User = get_user_model()


class Account(models.Model):
    """Financial account model (cash, bank, credit)."""
    
    class AccountType(models.TextChoices):
        CASH = 'CASH', _('Cash')
        BANK = 'BANK', _('Bank Account')
        CREDIT = 'CREDIT', _('Credit Card')
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='accounts'
    )
    account_name = models.CharField(
        _('account name'),
        max_length=100
    )
    account_type = models.CharField(
        _('account type'),
        max_length=10,
        choices=AccountType.choices,
        default=AccountType.CASH
    )
    currency = models.CharField(
        _('currency'),
        max_length=3,
        default='USD'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'accounts'
        verbose_name = _('account')
        verbose_name_plural = _('accounts')
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'account_name'],
                name='unique_account_name_per_user'
            )
        ]
    
    def __str__(self):
        return f"{self.account_name} ({self.get_account_type_display()})"
    
    @property
    def balance(self):
        """Calculate account balance from transactions."""
        from apps.transactions.models import Transaction
        from decimal import Decimal
        
        transactions = Transaction.objects.filter(account=self)
        if not transactions.exists():
            return Decimal('0.00')
        
        income = transactions.filter(transaction_type='INCOME').aggregate(
            total=models.Sum('amount')
        )['total'] or Decimal('0.00')
        
        expense = transactions.filter(transaction_type='EXPENSE').aggregate(
            total=models.Sum('amount')
        )['total'] or Decimal('0.00')
        
        return income - expense