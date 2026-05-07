from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from apps.accounts.models import Account

User = get_user_model()


class Transaction(models.Model):
    """Financial transaction model (income or expense)."""
    
    class TransactionType(models.TextChoices):
        INCOME = 'INCOME', _('Income')
        EXPENSE = 'EXPENSE', _('Expense')
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='transactions'
    )
    account = models.ForeignKey(
        Account,
        on_delete=models.CASCADE,
        related_name='transactions'
    )
    amount = models.DecimalField(
        _('amount'),
        max_digits=12,
        decimal_places=2
    )
    date = models.DateField(_('date'))
    category = models.CharField(
        _('category'),
        max_length=100
    )
    description = models.TextField(
        _('description'),
        blank=True,
        default=''
    )
    transaction_type = models.CharField(
        _('transaction type'),
        max_length=10,
        choices=TransactionType.choices,
        default=TransactionType.EXPENSE
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'transactions'
        verbose_name = _('transaction')
        verbose_name_plural = _('transactions')
        ordering = ['-date', '-created_at']
        indexes = [
            models.Index(fields=['user', 'date']),
            models.Index(fields=['user', 'category']),
            models.Index(fields=['user', 'account']),
        ]
    
    def __str__(self):
        return f"{self.date}: {self.amount} ({self.category})"
    
    def save(self, *args, **kwargs):
        """Ensure transaction belongs to the same user as account."""
        if self.user_id != self.account.user_id:
            raise ValueError("Transaction user must match account user")
        super().save(*args, **kwargs)