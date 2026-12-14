/* =========================================
   SMARTSPEND - BUDGET MANAGEMENT
   Monthly Budget, Spending & Remaining
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const budgetForm = document.getElementById("budgetForm");

    const budgetAmount = document.getElementById("budgetAmount");
    const budgetMonth = document.getElementById("budgetMonth");
    const budgetYear = document.getElementById("budgetYear");

    const budgetSummary = {
        limit: document.getElementById("summaryLimit"),
        spent: document.getElementById("summarySpent"),
        remaining: document.getElementById("summaryRemaining"),
        progress: document.getElementById("summaryProgress"),
        warning: document.getElementById("budgetWarning")
    };

    const dashboardBudget = {
        amount: document.getElementById("monthlyBudget"),
        spent: document.getElementById("budgetSpent"),
        remaining: document.getElementById("budgetRemaining"),
        progress: document.getElementById("budgetProgress"),
        status: document.getElementById("budgetStatus"),
        message: document.getElementById("budgetMessage")
    };


    // =====================================
    // DEFAULT MONTH AND YEAR
    // =====================================

    const today = new Date();

    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    if (budgetMonth) {
        budgetMonth.value = currentMonth;
    }

    if (budgetYear) {
        budgetYear.value = currentYear;
    }


    // =====================================
    // DISPLAY HELPERS
    // =====================================

    function updateProgress(element, percentage) {

        if (!element) {
            return;
        }

        const safePercentage = Math.min(
            Math.max(percentage, 0),
            100
        );

        element.style.width = `${safePercentage}%`;

        if (percentage >= 100) {
            element.style.background = "#e45454";
        } else {
            element.style.background = "#635bff";
        }
    }


    function updateBudgetDisplay(data, isDashboard = false) {

        const budget = data.budget;

        if (!budget) {

            if (isDashboard) {

                if (dashboardBudget.amount) {
                    dashboardBudget.amount.textContent = formatCurrency(0);
                }

                if (dashboardBudget.spent) {
                    dashboardBudget.spent.textContent = formatCurrency(0);
                }

                if (dashboardBudget.remaining) {
                    dashboardBudget.remaining.textContent = formatCurrency(0);
                }

                updateProgress(dashboardBudget.progress, 0);

                if (dashboardBudget.status) {
                    dashboardBudget.status.textContent = "No budget set";
                }

                if (dashboardBudget.message) {
                    dashboardBudget.message.textContent =
                        "Set a monthly budget to track your spending.";
                }

            } else {

                if (budgetSummary.limit) {
                    budgetSummary.limit.textContent = formatCurrency(0);
                }

                if (budgetSummary.spent) {
                    budgetSummary.spent.textContent = formatCurrency(0);
                }

                if (budgetSummary.remaining) {
                    budgetSummary.remaining.textContent = formatCurrency(0);
                }

                updateProgress(budgetSummary.progress, 0);

                if (budgetSummary.warning) {
                    budgetSummary.warning.textContent =
                        "No budget set for this month. Create one to track your expenses.";
                }
            }

            return;
        }


        const limit = Number(budget.amount) || 0;
        const spent = Number(data.spent) || 0;
        const remaining = Number(data.remaining) || 0;

        const percentage = limit > 0
            ? (spent / limit) * 100
            : 0;


        if (isDashboard) {

            if (dashboardBudget.amount) {
                dashboardBudget.amount.textContent = formatCurrency(limit);
            }

            if (dashboardBudget.spent) {
                dashboardBudget.spent.textContent = formatCurrency(spent);
            }

            if (dashboardBudget.remaining) {
                dashboardBudget.remaining.textContent = formatCurrency(remaining);
            }

            updateProgress(dashboardBudget.progress, percentage);

            if (dashboardBudget.status) {

                dashboardBudget.status.textContent =
                    `${Math.round(percentage)}% of budget used`;
            }

            if (dashboardBudget.message) {

                if (percentage >= 100) {
                    dashboardBudget.message.textContent =
                        "Warning! You have reached or exceeded your monthly budget.";
                } else {
                    dashboardBudget.message.textContent =
                        `${Math.max(0, 100 - Math.round(percentage))}% of your budget is remaining.`;
                }
            }

        } else {

            if (budgetSummary.limit) {
                budgetSummary.limit.textContent = formatCurrency(limit);
            }

            if (budgetSummary.spent) {
                budgetSummary.spent.textContent = formatCurrency(spent);
            }

            if (budgetSummary.remaining) {
                budgetSummary.remaining.textContent = formatCurrency(remaining);
            }

            updateProgress(budgetSummary.progress, percentage);

            if (budgetSummary.warning) {

                if (remaining < 0) {

                    budgetSummary.warning.textContent =
                        `You exceeded your budget by ${formatCurrency(Math.abs(remaining))}.`;

                } else if (percentage >= 80) {

                    budgetSummary.warning.textContent =
                        "You have used most of your budget. Try to control your spending.";

                } else {

                    budgetSummary.warning.textContent =
                        "Good job! Keep managing your money wisely.";
                }
            }
        }
    }


    // =====================================
    // LOAD BUDGET FROM BACKEND
    // =====================================

    async function loadBudget(month, year, isDashboard = false) {

        if (!getToken()) {
            return;
        }

        try {

            const data = await API.getBudget(month, year);

            updateBudgetDisplay(data, isDashboard);

            return data;

        } catch (error) {

            console.error("Budget loading error:", error);

            if (!isDashboard && budgetSummary.warning) {
                budgetSummary.warning.textContent =
                    "Unable to load budget. Please try again.";
            }

            if (isDashboard && dashboardBudget.message) {
                dashboardBudget.message.textContent =
                    "Unable to load budget information.";
            }
        }
    }


    // =====================================
    // LOAD SELECTED BUDGET
    // =====================================

    async function loadSelectedBudget() {

        const month = Number(budgetMonth?.value || currentMonth);
        const year = Number(budgetYear?.value || currentYear);

        if (month < 1 || month > 12 || year < 2020 || year > 2100) {
            return;
        }

        await loadBudget(month, year, false);
    }


    // =====================================
    // SAVE MONTHLY BUDGET
    // =====================================

    if (budgetForm) {

        budgetForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const amount = Number(budgetAmount.value);
            const month = Number(budgetMonth.value);
            const year = Number(budgetYear.value);

            // Use the message element inside this form.
            const formMessage = budgetForm.querySelector(".form-message");

            if (
                !Number.isFinite(amount) ||
                amount <= 0 ||
                month < 1 ||
                month > 12 ||
                year < 2020 ||
                year > 2100
            ) {

                showMessage(
                    formMessage,
                    "Please enter valid budget details.",
                    "error"
                );

                return;
            }

            const submitButton = budgetForm.querySelector('[type="submit"]');

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Saving...";
            }

            try {

                await API.saveBudget({
                    amount: amount,
                    month: month,
                    year: year
                });

                showMessage(
                    formMessage,
                    "Monthly budget saved successfully!"
                );

                await loadBudget(month, year, false);

                if (month === currentMonth && year === currentYear) {
                    await loadBudget(currentMonth, currentYear, true);
                }

                document.dispatchEvent(new Event("smartspend:dataUpdated"));

            } catch (error) {

                showMessage(
                    formMessage,
                    error.message || "Unable to save budget.",
                    "error"
                );

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "Save Budget";
                }
            }

        });

    }


    // =====================================
    // MONTH / YEAR CHANGE
    // =====================================

    if (budgetMonth) {
        budgetMonth.addEventListener("change", loadSelectedBudget);
    }

    if (budgetYear) {
        budgetYear.addEventListener("change", loadSelectedBudget);
    }


    // =====================================
    // REFRESH AFTER TRANSACTION CHANGES
    // =====================================

    document.addEventListener("smartspend:dataUpdated", function () {

        loadBudget(currentMonth, currentYear, true);

        const selectedMonth = Number(budgetMonth?.value || currentMonth);
        const selectedYear = Number(budgetYear?.value || currentYear);

        loadBudget(selectedMonth, selectedYear, false);
    });


    // =====================================
    // INITIAL LOAD
    // =====================================

    if (getToken()) {

        loadBudget(currentMonth, currentYear, true);

        loadSelectedBudget();
    }


    // Make budget functions available to other scripts.
    window.loadBudget = loadBudget;
    window.loadSelectedBudget = loadSelectedBudget;

});