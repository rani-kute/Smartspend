from decimal import Decimal
from django.db.models.functions import TruncMonth

from django.db.models import Sum
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.utils import timezone

from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.authtoken.models import Token

from .models import Transaction, MonthlyBudget
from .serializers import (
    RegisterSerializer,
    TransactionSerializer,
    MonthlyBudgetSerializer
)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(username=username, password=password)

        if not user:
            return Response(
                {'error': 'Invalid username or password'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Login successful',
            'token': token.key,
            'username': user.username,
            'email': user.email
        })


class TransactionListCreateView(generics.ListCreateAPIView):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Transaction.objects.filter(user=self.request.user)

        transaction_type = self.request.query_params.get('type')
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        month = self.request.query_params.get('month')
        year = self.request.query_params.get('year')

        if transaction_type:
            queryset = queryset.filter(transaction_type=transaction_type)

        if category:
            queryset = queryset.filter(category__iexact=category)

        if search:
            queryset = queryset.filter(title__icontains=search)

        if month:
            queryset = queryset.filter(date__month=month)

        if year:
            queryset = queryset.filter(date__year=year)

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TransactionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        transactions = Transaction.objects.filter(user=request.user)

        income = transactions.filter(
            transaction_type='income'
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        expense = transactions.filter(
            transaction_type='expense'
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        return Response({
            'total_income': income,
            'total_expenses': expense,
            'balance': income - expense,
            'total_transactions': transactions.count()
        })


class BudgetView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        month = request.query_params.get(
            'month', timezone.localdate().month
        )
        year = request.query_params.get(
            'year', timezone.localdate().year
        )

        budget = MonthlyBudget.objects.filter(
            user=request.user,
            month=month,
            year=year
        ).first()

        if not budget:
            return Response({
                'message': 'No budget set for this month.',
                'budget': None
            })

        expenses = Transaction.objects.filter(
            user=request.user,
            transaction_type='expense',
            date__month=month,
            date__year=year
        ).aggregate(total=Sum('amount'))['total'] or Decimal('0.00')

        return Response({
            'budget': MonthlyBudgetSerializer(budget).data,
            'spent': expenses,
            'remaining': budget.amount - expenses
        })

    def post(self, request):
        serializer = MonthlyBudgetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        budget, created = MonthlyBudget.objects.update_or_create(
            user=request.user,
            month=serializer.validated_data['month'],
            year=serializer.validated_data['year'],
            defaults={'amount': serializer.validated_data['amount']}
        )

        return Response(
            MonthlyBudgetSerializer(budget).data,
            status=status.HTTP_201_CREATED
        )


class AnalyticsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        transactions = Transaction.objects.filter(
            user=request.user,
            transaction_type='expense'
        )

        categories = transactions.values('category').annotate(
            total=Sum('amount')
        ).order_by('-total')

        monthly = transactions.annotate(
            month=TruncMonth('date')
        ).values('month').annotate(
            total=Sum('amount')
        ).order_by('month')

        return Response({
            'category_breakdown': categories,
            'monthly_expenses': monthly
        })


class SmartSuggestionsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.localdate()
        current_month = today.month
        current_year = today.year

        expenses = Transaction.objects.filter(
            user=request.user,
            transaction_type='expense',
            date__month=current_month,
            date__year=current_year
        )

        total_expenses = expenses.aggregate(
            total=Sum('amount')
        )['total'] or Decimal('0.00')

        category_totals = list(
            expenses.values('category')
            .annotate(total=Sum('amount'))
            .order_by('-total')
        )

        budget = MonthlyBudget.objects.filter(
            user=request.user,
            month=current_month,
            year=current_year
        ).first()

        suggestions = []

        # No expense records
        if total_expenses == 0:
            suggestions.append({
                'type': 'info',
                'title': 'Start Tracking Expenses',
                'message': 'Add your expenses to receive personalized spending suggestions.'
            })

        else:
            # Highest spending category
            if category_totals:
                top_category = category_totals[0]
                category_name = top_category['category']
                category_amount = top_category['total']

                percentage = (
                    category_amount / total_expenses
                ) * Decimal('100')

                if percentage >= 30:
                    suggestions.append({
                        'type': 'warning',
                        'title': 'High Category Spending',
                        'message': (
                            f'You spend the most on {category_name}. '
                            f'It represents {percentage:.1f}% of your monthly expenses. '
                            'Consider reducing unnecessary spending in this category.'
                        )
                    })

            # General savings suggestion
            suggestions.append({
                'type': 'success',
                'title': 'Savings Tip',
                'message': 'Review your daily expenses and avoid unnecessary purchases to improve your savings.'
            })

        # Monthly budget analysis
        if budget:

            remaining = budget.amount - total_expenses

            if total_expenses > budget.amount:
                exceeded = total_expenses - budget.amount

                suggestions.append({
                    'type': 'danger',
                    'title': 'Budget Exceeded',
                    'message': (
                        f'You have exceeded your monthly budget by '
                        f'₹{exceeded:.2f}. Try to reduce your remaining expenses.'
                    )
                })

            elif total_expenses >= budget.amount * Decimal('0.80'):
                suggestions.append({
                    'type': 'warning',
                    'title': 'Budget Almost Used',
                    'message': (
                        f'You have used 80% or more of your monthly budget. '
                        f'Only ₹{remaining:.2f} remains. Spend carefully.'
                    )
                })

            else:
                suggestions.append({
                    'type': 'success',
                    'title': 'Budget Under Control',
                    'message': (
                        f'Good job! You have ₹{remaining:.2f} remaining '
                        'in your monthly budget.'
                    )
                })

        else:
            suggestions.append({
                'type': 'info',
                'title': 'Set a Monthly Budget',
                'message': 'Create a monthly budget to track your spending and improve financial discipline.'
            })

        return Response({
            'month': current_month,
            'year': current_year,
            'total_expenses': total_expenses,
            'monthly_budget': budget.amount if budget else None,
            'suggestions': suggestions
        })