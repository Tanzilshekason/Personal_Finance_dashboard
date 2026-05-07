from rest_framework import generics, permissions, filters
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .models import Account
from .serializers import AccountSerializer


class AccountListView(generics.ListCreateAPIView):
    """View for listing and creating accounts."""
    
    serializer_class = AccountSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    ordering_fields = ['account_name', 'created_at']
    ordering = ['account_name']
    
    def get_queryset(self):
        return Account.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AccountDetailView(generics.RetrieveUpdateDestroyAPIView):
    """View for retrieving, updating, and deleting accounts."""
    
    serializer_class = AccountSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Account.objects.filter(user=self.request.user)


class AccountBalanceView(generics.RetrieveAPIView):
    """View for retrieving account balance."""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, *args, **kwargs):
        try:
            account = Account.objects.get(
                id=kwargs['pk'],
                user=request.user
            )
            return Response({
                'account_id': account.id,
                'account_name': account.account_name,
                'balance': account.balance
            })
        except Account.DoesNotExist:
            return Response(
                {'detail': 'Account not found.'},
                status=404
            )