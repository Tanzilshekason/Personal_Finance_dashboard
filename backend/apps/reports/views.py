from decimal import Decimal
from django.db.models import Sum, Q, Count
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError
from django.http import HttpResponse
from xml.sax.saxutils import escape
import csv
import io
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.units import inch

from apps.accounts.models import Account
from apps.transactions.models import Transaction
from apps.budgets.models import Budget
from .models import AssetLiability
from .serializers import AssetLiabilitySerializer


class NetWorthView(APIView):
    """View for calculating net worth from assets and liabilities"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        date_str = request.query_params.get('date')
        if date_str:
            try:
                filter_date = timezone.datetime.strptime(date_str, '%Y-%m-%d').date()
            except (ValueError, TypeError):
                filter_date = timezone.now().date()
        else:
            filter_date = timezone.now().date()

        assets_query = AssetLiability.objects.filter(user=user, type='ASSET')
        if date_str:
            assets_query = assets_query.filter(created_at__lte=filter_date)
        total_assets = assets_query.aggregate(total=Sum('value'))['total'] or Decimal('0.00')

        liabilities_query = AssetLiability.objects.filter(user=user, type='LIABILITY')
        if date_str:
            liabilities_query = liabilities_query.filter(created_at__lte=filter_date)
        total_liabilities = liabilities_query.aggregate(total=Sum('value'))['total'] or Decimal('0.00')

        net_worth = total_assets - total_liabilities
        cash_balance = sum(account.balance for account in Account.objects.filter(user=user))

        data = {
            'total_assets': total_assets,
            'total_liabilities': total_liabilities,
            'net_worth': net_worth,
            'cash_balance': cash_balance,
            'total_assets_count': AssetLiability.objects.filter(user=user, type='ASSET').count(),
            'total_liabilities_count': AssetLiability.objects.filter(user=user, type='LIABILITY').count(),
        }

        return Response(data)


class BudgetAlertView(APIView):
    """View for retrieving budget alerts (budgets near or over limit)"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        budgets = Budget.objects.filter(user=user)
        alerts = []

        for budget in budgets:
            spent = budget.spent_amount
            limit = budget.budget_amount
            percent = (spent / limit * 100) if limit > 0 else 0

            if percent >= 75:
                alerts.append({
                    'id': budget.id,
                    'category': budget.category,
                    'budget_amount': limit,
                    'spent_amount': spent,
                    'remaining_amount': budget.remaining_amount,
                    'percent_used': round(float(percent), 2),
                    'status': 'DANGER' if percent >= 100 else 'WARNING'
                })

        return Response(alerts)


class MonthlyCashFlowView(APIView):
    """View for retrieving historical monthly income vs expenses"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')

        if start_date_str and end_date_str:
            try:
                start_date = timezone.datetime.strptime(start_date_str, '%Y-%m-%d').date()
                end_date = timezone.datetime.strptime(end_date_str, '%Y-%m-%d').date()
            except (ValueError, TypeError):
                end_date = timezone.now().date()
                start_date = (end_date - timezone.timedelta(days=365)).replace(day=1)
        else:
            end_date = timezone.now().date()
            start_date = (end_date - timezone.timedelta(days=365)).replace(day=1)

        transactions = Transaction.objects.filter(
            user=user,
            date__gte=start_date,
            date__lte=end_date
        )

        from django.db.models.functions import TruncMonth

        cash_flow = transactions.annotate(
            month=TruncMonth('date')
        ).values('month', 'transaction_type').annotate(
            total=Sum('amount')
        ).order_by('month')

        result = {}
        for entry in cash_flow:
            month_str = entry['month'].strftime('%b %Y')
            if month_str not in result:
                result[month_str] = {
                    'month': month_str,
                    'income': Decimal('0.00'),
                    'expense': Decimal('0.00'),
                    'net': Decimal('0.00')
                }

            if entry['transaction_type'] == 'INCOME':
                result[month_str]['income'] = entry['total']
            else:
                result[month_str]['expense'] = entry['total']

            result[month_str]['net'] = result[month_str]['income'] - result[month_str]['expense']

        return Response(sorted(result.values(), key=lambda x: timezone.datetime.strptime(x['month'], '%b %Y').date()))


class AssetLiabilityListView(generics.ListCreateAPIView):
    """View for listing and creating assets/liabilities"""
    serializer_class = AssetLiabilitySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return AssetLiability.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AssetLiabilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    """View for retrieving, updating, and deleting individual assets/liabilities"""
    serializer_class = AssetLiabilitySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return AssetLiability.objects.filter(user=self.request.user)


class FinancialReportView(APIView):
    """View for generating financial reports with filtering and CSV export.

    Supports filtering by:
      - start_date / end_date
      - category
      - account_id

    Export formats:
      - json (default) – returns summary + transactions + category breakdown
      - csv  – streams a downloadable CSV of all filtered transactions
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        category = request.query_params.get('category')
        account_id = request.query_params.get('account_id')
        export_format = request.query_params.get('export', 'json')

        # We no longer force a default date range here to ensure consistency 
        # with the JSON view and allow "Export All" to work correctly.

        query = Q(user=user)

        if start_date:
            query &= Q(date__gte=start_date)
        if end_date:
            query &= Q(date__lte=end_date)
        if category:
            query &= Q(category=category)
        if account_id:
            query &= Q(account_id=account_id)

        transactions = Transaction.objects.filter(query).select_related('account').order_by('-date')

        # ── CSV Export ──────────────────────────────────────────────────────
        if export_format == 'csv':
            try:
                output = io.StringIO()
                writer = csv.writer(output)
                writer.writerow(['Date', 'Description', 'Category', 'Type', 'Amount', 'Account'])
                for t in transactions:
                    writer.writerow([
                        t.date.strftime('%Y-%m-%d') if t.date else '',
                        t.description or '',
                        t.category,
                        t.transaction_type,
                        str(t.amount),
                        t.account.account_name if t.account else '',
                    ])
                response = HttpResponse(output.getvalue(), content_type='text/csv')
                filename = f'transactions_{start_date or "all"}_{end_date or "all"}.csv'
                response['Content-Disposition'] = f'attachment; filename="{filename}"'
                return response
            except Exception as e:
                import traceback
                with open('export_error.log', 'a') as f:
                    f.write(f"CSV Export Error: {str(e)}\n{traceback.format_exc()}\n")
                return Response({'detail': f'CSV Export failed: {str(e)}'}, status=500)

        # ── PDF Export ──────────────────────────────────────────────────────
        if export_format == 'pdf':
            try:
                buffer = io.BytesIO()
                doc = SimpleDocTemplate(buffer, pagesize=letter)
                elements = []
                styles = getSampleStyleSheet()
                
                # Title
                elements.append(Paragraph("Financial Transaction Report", styles['Title']))
                elements.append(Spacer(1, 0.2*inch))
                
                # Metadata
                date_range = f"{start_date or 'All time'} to {end_date or 'Present'}"
                elements.append(Paragraph(f"<b>Date Range:</b> {date_range}", styles['Normal']))
                if category:
                    elements.append(Paragraph(f"<b>Category:</b> {category}", styles['Normal']))
                elements.append(Spacer(1, 0.2*inch))
                
                # Totals
                ti = transactions.filter(transaction_type='INCOME').aggregate(Sum('amount'))['amount__sum'] or Decimal('0.00')
                te = transactions.filter(transaction_type='EXPENSE').aggregate(Sum('amount'))['amount__sum'] or Decimal('0.00')
                
                summary_data = [
                    ['Total Income', 'Total Expenses', 'Net Cash Flow'],
                    [f"${float(ti):,.2f}", f"${float(te):,.2f}", f"${float(ti-te):,.2f}"]
                ]
                summary_table = Table(summary_data, colWidths=[2*inch]*3)
                summary_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                    ('BACKGROUND', (0, 1), (-1, 1), colors.beige),
                    ('GRID', (0, 0), (-1, -1), 1, colors.black)
                ]))
                elements.append(summary_table)
                elements.append(Spacer(1, 0.3*inch))
                
                # Transactions Table
                elements.append(Paragraph("<b>Transactions List</b>", styles['Heading2']))
                elements.append(Spacer(1, 0.1*inch))
                
                data = [['Date', 'Description', 'Category', 'Amount', 'Type']]
                for t in transactions[:500]: # Limit to 500 for performance
                    desc = escape(t.description or '')
                    cat = escape(t.category or '')
                    data.append([
                        t.date.strftime('%Y-%m-%d') if t.date else '',
                        desc[:30] + '...' if len(desc) > 30 else desc,
                        cat,
                        f"${float(t.amount):,.2f}",
                        t.transaction_type
                    ])
                
                t_table = Table(data, colWidths=[1*inch, 2.5*inch, 1.2*inch, 1*inch, 0.8*inch], repeatRows=1)
                t_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.darkblue),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                    ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                    ('ALIGN', (3, 0), (3, -1), 'RIGHT'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, -1), 9),
                    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.whitesmoke])
                ]))
                elements.append(t_table)
                
                doc.build(elements)
                pdf = buffer.getvalue()
                buffer.close()
                
                response = HttpResponse(pdf, content_type='application/pdf')
                filename = f'report_{start_date or "all"}_{end_date or "all"}.pdf'
                response['Content-Disposition'] = f'attachment; filename="{filename}"'
                return response
            except Exception as e:
                import traceback
                with open('export_error.log', 'a') as f:
                    f.write(f"PDF Export Error: {str(e)}\n{traceback.format_exc()}\n")
                return Response({'detail': f'PDF Export failed: {str(e)}'}, status=500)

        # ── JSON Report ─────────────────────────────────────────────────────
        total_income = transactions.filter(transaction_type='INCOME').aggregate(
            total=Sum('amount')
        )['total'] or Decimal('0.00')

        total_expense = transactions.filter(transaction_type='EXPENSE').aggregate(
            total=Sum('amount')
        )['total'] or Decimal('0.00')

        category_breakdown = transactions.filter(
            transaction_type='EXPENSE'
        ).values('category').annotate(
            total=Sum('amount'),
            count=Count('id')
        ).order_by('-total')

        report_data = {
            'summary': {
                'total_transactions': transactions.count(),
                'total_income': total_income,
                'total_expense': total_expense,
                'net_flow': total_income - total_expense,
                'date_range': {
                    'start_date': start_date,
                    'end_date': end_date,
                },
                'filters': {
                    'category': category,
                    'account_id': account_id,
                },
            },
            'transactions': [
                {
                    'id': t.id,
                    'date': t.date,
                    'amount': t.amount,
                    'category': t.category,
                    'description': t.description,
                    'type': t.transaction_type,
                    'account_name': t.account.account_name if t.account else None,
                }
                for t in transactions[:200]
            ],
            'category_breakdown': [
                {
                    'category': item['category'],
                    'amount': item['total'],
                    'transaction_count': item['count'],
                }
                for item in category_breakdown
            ],
        }

        return Response(report_data)


class TaxSummaryView(APIView):
    """View for generating tax summary report (income vs deductible expenses)."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        try:
            year = int(request.query_params.get('year', timezone.now().year))
            use_fy = request.query_params.get('use_fy', 'false').lower() == 'true'
        except (ValueError, TypeError):
            year = timezone.now().year
            use_fy = False

        if use_fy:
            # Financial Year: April 1st of 'year' to March 31st of 'year+1'
            start_date = timezone.datetime(year, 4, 1).date()
            end_date = timezone.datetime(year + 1, 3, 31).date()
            date_filter = Q(date__gte=start_date, date__lte=end_date)
            fy_label = f"FY {year}-{year+1}"
        else:
            date_filter = Q(date__year=year)
            fy_label = f"Calendar Year {year}"

        income_transactions = Transaction.objects.filter(
            Q(user=user, transaction_type='INCOME') & date_filter
        )

        all_expenses = Transaction.objects.filter(
            Q(user=user, transaction_type='EXPENSE') & date_filter
        )

        deductible_categories = ['Education', 'Medical', 'Charity', 'Home Office']
        deductible_expenses = all_expenses.filter(category__in=deductible_categories)

        total_income = income_transactions.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        total_deductible = deductible_expenses.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        total_expenses = all_expenses.aggregate(total=Sum('amount'))['total'] or Decimal('0.00')
        taxable_income = max(Decimal('0.00'), total_income - total_deductible)

        income_breakdown = income_transactions.values('category').annotate(
            total=Sum('amount'),
            count=Count('id'),
        ).order_by('-total')

        deductible_breakdown = deductible_expenses.values('category').annotate(
            total=Sum('amount'),
            count=Count('id'),
        ).order_by('-total')

        data = {
            'tax_year': year,
            'period_label': fy_label,
            'is_financial_year': use_fy,
            'total_income': total_income,
            'total_expenses': total_expenses,
            'total_deductible_expenses': total_deductible,
            'taxable_income': taxable_income,
            'income_transactions_count': income_transactions.count(),
            'deductible_expenses_count': deductible_expenses.count(),
            'deductible_categories': deductible_categories,
            'income_breakdown': [
                {'category': item['category'], 'amount': item['total'], 'count': item['count']}
                for item in income_breakdown
            ],
            'deductible_breakdown': [
                {'category': item['category'], 'amount': item['total'], 'count': item['count']}
                for item in deductible_breakdown
            ],
            'note': 'This is a simplified tax summary. Consult a tax professional for accurate tax filing.',
        }

        return Response(data)