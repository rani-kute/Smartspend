from django.urls import path

from .views import (
    RegisterView,
    LoginView,
    TransactionListCreateView,
    TransactionDetailView,
    DashboardView,
    BudgetView,
    AnalyticsView,
    SmartSuggestionsView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),

    path('transactions/', TransactionListCreateView.as_view(), name='transactions'),
    path('transactions/<int:pk>/', TransactionDetailView.as_view(), name='transaction-detail'),

    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('budget/', BudgetView.as_view(), name='budget'),
    path('analytics/', AnalyticsView.as_view(), name='analytics'),

    path('smart-suggestions/', SmartSuggestionsView.as_view(), name='smart-suggestions'),
]