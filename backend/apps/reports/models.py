from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _

User = get_user_model()


class AssetLiability(models.Model):
    """Model for assets and liabilities (for net worth calculation)."""
    
    class Type(models.TextChoices):
        ASSET = 'ASSET', _('Asset')
        LIABILITY = 'LIABILITY', _('Liability')
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='assets_liabilities'
    )
    name = models.CharField(
        _('name'),
        max_length=100
    )
    type = models.CharField(
        _('type'),
        max_length=10,
        choices=Type.choices
    )
    value = models.DecimalField(
        _('value'),
        max_digits=12,
        decimal_places=2
    )
    description = models.TextField(
        _('description'),
        blank=True,
        default=''
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'assets_liabilities'
        verbose_name = _('asset/liability')
        verbose_name_plural = _('assets/liabilities')
    
    def __str__(self):
        return f"{self.name}: {self.value} ({self.get_type_display()})"