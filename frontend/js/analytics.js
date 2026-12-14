/* =========================================
   SMARTSPEND - ANALYTICS
   Category & Monthly Expense Charts
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    let categoryChart = null;
    let monthlyChart = null;

    const categoryCanvas = document.getElementById("analyticsCategoryChart");
    const monthlyCanvas = document.getElementById("monthlyChart");


    // =====================================
    // CHART DEFAULT SETTINGS
    // =====================================

    Chart.defaults.font.family = "Inter, sans-serif";
    Chart.defaults.color = "#85899d";

    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.padding = 18;


    // =====================================
    // CATEGORY CHART
    // =====================================

    function renderCategoryChart(categories) {

        if (!categoryCanvas) {
            return;
        }

        if (categoryChart) {
            categoryChart.destroy();
        }

        const labels = categories.map(item => item.category);

        const values = categories.map(item => Number(item.total));

        const colors = [
            "#635bff",
            "#16a675",
            "#ff9f43",
            "#e45454",
            "#3998e8",
            "#c56cf0",
            "#20bfbc",
            "#f6c445",
            "#7886a5",
            "#ff7b9c"
        ];

        categoryChart = new Chart(categoryCanvas, {

            type: "doughnut",

            data: {
                labels: labels,

                datasets: [{
                    data: values,
                    backgroundColor: colors,
                    borderWidth: 0,
                    hoverOffset: 8
                }]
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,

                cutout: "68%",

                plugins: {

                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        callbacks: {
                            label: function (context) {

                                return `${context.label}: ${formatCurrency(context.raw)}`;
                            }
                        }
                    }
                }
            }
        });
    }


    // =====================================
    // MONTHLY EXPENSE CHART
    // =====================================

    function renderMonthlyChart(monthlyData) {

        if (!monthlyCanvas) {
            return;
        }

        if (monthlyChart) {
            monthlyChart.destroy();
        }

        const labels = monthlyData.map(item => {

            const date = new Date(item.month);

            return date.toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric"
            });

        });

        const values = monthlyData.map(item => Number(item.total));

        monthlyChart = new Chart(monthlyCanvas, {

            type: "bar",

            data: {

                labels: labels,

                datasets: [{
                    label: "Monthly Expenses",
                    data: values,

                    backgroundColor: "#635bff",
                    hoverBackgroundColor: "#5148e5",

                    borderRadius: 8,
                    maxBarThickness: 45
                }]
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    },

                    tooltip: {
                        callbacks: {
                            label: function (context) {

                                return `Expenses: ${formatCurrency(context.raw)}`;
                            }
                        }
                    }
                },

                scales: {

                    x: {
                        grid: {
                            display: false
                        }
                    },

                    y: {
                        beginAtZero: true,

                        ticks: {
                            callback: function (value) {
                                return "₹" + value;
                            }
                        }
                    }
                }
            }
        });
    }


    // =====================================
    // LOAD ANALYTICS FROM BACKEND
    // =====================================

    async function loadAnalytics() {

        if (!getToken()) {
            return;
        }

        try {

            const response = await API.getAnalytics();

            const categories = response.category_breakdown || [];
            const monthly = response.monthly_expenses || [];

            renderCategoryChart(categories);

            renderMonthlyChart(monthly);

            if (categories.length === 0 && categoryCanvas) {

                const context = categoryCanvas.getContext("2d");

                if (context) {
                    context.clearRect(
                        0,
                        0,
                        categoryCanvas.width,
                        categoryCanvas.height
                    );
                }
            }

        } catch (error) {

            console.error("Analytics loading error:", error);

        }
    }


    // =====================================
    // REFRESH AFTER DATA CHANGES
    // =====================================

    document.addEventListener("smartspend:dataUpdated", function () {
        loadAnalytics();
    });


    // =====================================
    // INITIAL LOAD
    // =====================================

    if (getToken()) {
        loadAnalytics();
    }


    // =====================================
    // PUBLIC FUNCTION
    // =====================================

    window.loadAnalytics = loadAnalytics;

});