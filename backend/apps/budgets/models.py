from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _

User = get_user_model()


class Budget(models.Model):
    """Budget model for category spending limits."""
    
    class Period(models.TextChoices):
        MONTHLY = 'MONTHLY', _('Monthly')
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='budgets'
    )
    category = models.CharField(
        _('category'),
        max_length=100
    )
    budget_amount = models.DecimalField(
        _('budget amount'),
        max_digits=12,
        decimal_places=2
    )
    period = models.CharField(
        _('period'),
        max_length=10,
        choices=Period.choices,
        default=Period.MONTHLY
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'budgets'
        verbose_name = _('budget')
        verbose_name_plural = _('budgets')
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'category'],
                name='unique_budget_category_per_user'
            )
        ]
    
    def __str__(self):
        return f"{self.category}: {self.budget_amount} ({self.get_period_display()})"
    
    @property
    def spent_amount(self):
        """Calculate total spent in this category for current period."""
        from apps.transactions.models import Transaction
        from django.utils import timezone
        
        # For monthly budgets, calculate spent in current month
        today = timezone.now().date()
        start_of_month = today.replace(day=1)
        
        spent = Transaction.objects.filter(
            user=self.user,
            category=self.category,
            transaction_type='EXPENSE',
            date__gte=start_of_month,
            date__lte=today
        ).aggregate(
            total=models.Sum('amount')
        )['total'] or 0.00
        
        return spent
    
    @property
    def remaining_amount(self):
        """Calculate remaining budget."""
        return self.budget_amount - self.spent_amount
    
    @property
    def alert_exceeded(self):
        """Check if budget is exceeded."""
        return self.spent_amount > self.budget_amount