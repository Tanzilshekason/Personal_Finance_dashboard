import csv
import io
from datetime import datetime
from django.db import transaction as db_transaction
from django.http import HttpResponse
from rest_framework import generics, permissions, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone

from .models import Transaction
from .serializers import TransactionSerializer, TransferSerializer
from apps.accounts.models import Account


class TransactionListView(generics.ListCreateAPIView):
    """View for listing and creating transactions."""
    
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter, filters.SearchFilter]
    filterset_fields = ['account', 'category', 'transaction_type', 'date']
    ordering_fields = ['date', 'amount', 'created_at']
    ordering = ['-date', '-created_at']
    search_fields = ['description', 'category']
    
    def get_queryset(self):
        queryset = Transaction.objects.filter(user=self.request.user)
        
        # Date range filtering
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)
            
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TransactionDetailView(generics.RetrieveUpdateDestroyAPIView):
    """View for retrieving, updating, and deleting transactions."""
    
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)


class TransferView(APIView):
    """View for transferring funds between accounts."""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = TransferSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            source_account = serializer.validated_data['source_account']
            destination_account = serializer.validated_data['destination_account']
            amount = serializer.validated_data['amount']
            date = serializer.validated_data['date']
            description = serializer.validated_data.get('description', 'Transfer')
            
            try:
                with db_transaction.atomic():
                    # Create debit transaction (expense from source)
                    debit = Transaction.objects.create(
                        user=request.user,
                        account=source_account,
                        amount=amount,
                        date=date,
                        category='Transfer',
                        description=f"{description} to {destination_account.account_name}",
                        transaction_type='EXPENSE'
                    )
                    
                    # Create credit transaction (income to destination)
                    credit = Transaction.objects.create(
                        user=request.user,
                        account=destination_account,
                        amount=amount,
                        date=date,
                        category='Transfer',
                        description=f"{description} from {source_account.account_name}",
                        transaction_type='INCOME'
                    )
                    
                    return Response({
                        'debit_transaction': TransactionSerializer(debit).data,
                        'credit_transaction': TransactionSerializer(credit).data,
                        'message': 'Transfer completed successfully.'
                    }, status=status.HTTP_201_CREATED)
                    
            except Exception as e:
                return Response(
                    {'detail': f'Transfer failed: {str(e)}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TransactionExportView(APIView):
    """View for exporting transactions as CSV."""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        # Get filter parameters
        account_id = request.GET.get('account_id')
        start_date = request.GET.get('start_date')
        end_date = request.GET.get('end_date')
        category = request.GET.get('category')
        
        # Build queryset
        queryset = Transaction.objects.filter(user=request.user)
        
        if account_id:
            queryset = queryset.filter(account_id=account_id)
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)
        if category:
            queryset = queryset.filter(category=category)
        
        # Create CSV response
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="transactions.csv"'
        
        writer = csv.writer(response)
        writer.writerow([
            'Date', 'Amount', 'Type', 'Category', 'Description',
            'Account', 'Created At'
        ])
        
        for transaction in queryset:
            writer.writerow([
                transaction.date,
                transaction.amount,
                transaction.get_transaction_type_display(),
                transaction.category,
                transaction.description,
                transaction.account.account_name,
                transaction.created_at
            ])
        
        return response


class TransactionImportView(APIView):
    """View for importing transactions from CSV."""
    
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        if 'file' not in request.FILES:
            return Response(
                {'detail': 'No file provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        csv_file = request.FILES['file']
        account_id = request.GET.get('account_id')
        
        if not account_id:
            return Response(
                {'detail': 'Account ID is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            account = Account.objects.get(id=account_id, user=request.user)
        except Account.DoesNotExist:
            return Response(
                {'detail': 'Account not found or does not belong to you.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        try:
            # Read CSV file
            data_set = csv_file.read().decode('UTF-8')
            io_string = io.StringIO(data_set)
            reader = csv.DictReader(io_string)
            
            imported_count = 0
            errors = []
            
            for row_num, row in enumerate(reader, start=1):
                try:
                    # Parse row data
                    date_str = row.get('date', '').strip()
                    amount_str = row.get('amount', '').strip()
                    category = row.get('category', '').strip()
                    description = row.get('description', '').strip()
                    transaction_type = row.get('type', 'EXPENSE').strip().upper()
                    
                    # Validate required fields
                    if not date_str or not amount_str or not category:
                        errors.append(f'Row {row_num}: Missing required fields')
                        continue
                    
                    # Parse date
                    try:
                        date = datetime.strptime(date_str, '%Y-%m-%d').date()
                    except ValueError:
                        errors.append(f'Row {row_num}: Invalid date format (expected YYYY-MM-DD)')
                        continue
                    
                    # Parse amount
                    try:
                        amount = float(amount_str)
                        if amount <= 0:
                            errors.append(f'Row {row_num}: Amount must be positive')
                            continue
                    except ValueError:
                        errors.append(f'Row {row_num}: Invalid amount')
                        continue
                    
                    # Create transaction
                    Transaction.objects.create(
                        user=request.user,
                        account=account,
                        amount=amount,
                        date=date,
                        category=category,
                        description=description,
                        transaction_type=transaction_type if transaction_type in ['INCOME', 'EXPENSE'] else 'EXPENSE'
                    )
                    imported_count += 1
                    
                except Exception as e:
                    errors.append(f'Row {row_num}: {str(e)}')
            
            return Response({
                'imported_count': imported_count,
                'error_count': len(errors),
                'errors': errors[:10] if errors else []
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response(
                {'detail': f'Failed to process CSV: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )