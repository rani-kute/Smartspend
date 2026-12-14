from django.contrib import admin
from .models import Transaction, MonthlyBudget


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'title',
        'amount',
        'transaction_type',
        'category',
        'date',
    )

    list_filter = (
        'transaction_type',
        'category',
        'date',
    )

    search_fields = (
        'title',
        'category',
        'user__username',
    )

    ordering = ('-date',)


@admin.register(MonthlyBudget)
class MonthlyBudgetAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'month',
        'year',
        'amount',
    )

    list_filter = ('month', 'year')
    search_fields = ('user__username',)