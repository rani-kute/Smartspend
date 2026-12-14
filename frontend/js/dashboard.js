/* =========================================
   SMARTSPEND - DASHBOARD
   Navigation, Summary, Charts & Suggestions
   Mobile Responsive Sidebar
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // ELEMENTS
    // =====================================

    const navLinks = document.querySelectorAll(".nav-link[data-section]");
    const pageSections = document.querySelectorAll(".page-section");

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    const currentDateElement = document.getElementById("currentDate");

    const totalBalance = document.getElementById("totalBalance");
    const totalIncome = document.getElementById("totalIncome");
    const totalExpenses = document.getElementById("totalExpenses");

    const categoryCanvas = document.getElementById("categoryChart");
    const suggestionsContainer = document.getElementById("smartSuggestions");

    let dashboardCategoryChart = null;


    // =====================================
    // MOBILE SIDEBAR OVERLAY
    // =====================================

    let sidebarOverlay = document.querySelector(".sidebar-overlay");

    if (!sidebarOverlay && sidebar) {
        sidebarOverlay = document.createElement("div");
        sidebarOverlay.className = "sidebar-overlay";
        document.body.appendChild(sidebarOverlay);
    }

    function openSidebar() {

        if (!sidebar) return;

        sidebar.classList.add("open");

        if (sidebarOverlay) {
            sidebarOverlay.classList.add("show");
        }

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "true");
        }

        document.body.style.overflow = "hidden";
    }

    function closeSidebar() {

        if (sidebar) {
            sidebar.classList.remove("open");
        }

        if (sidebarOverlay) {
            sidebarOverlay.classList.remove("show");
        }

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
        }

        document.body.style.overflow = "";
    }

    if (menuToggle && sidebar) {

        menuToggle.setAttribute("aria-controls", "sidebar");
        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.addEventListener("click", function () {

            if (sidebar.classList.contains("open")) {
                closeSidebar();
            } else {
                openSidebar();
            }

        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", closeSidebar);
    }

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeSidebar();
        }

    });

    window.addEventListener("resize", function () {

        if (window.innerWidth > 900) {
            closeSidebar();
        }

    });


    // =====================================
    // PAGE NAVIGATION
    // =====================================

    function showSection(sectionId) {

        const targetSection = document.getElementById(sectionId);

        if (!targetSection || !targetSection.classList.contains("page-section")) {
            return;
        }

        pageSections.forEach(section => {
            section.classList.remove("active");
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
        });

        targetSection.classList.add("active");

        const activeLink = document.querySelector(
            `.nav-link[data-section="${sectionId}"]`
        );

        if (activeLink) {
            activeLink.classList.add("active");
        }

        closeSidebar();

        if (sectionId === "analytics" && window.loadAnalytics) {
            window.loadAnalytics();
        }

        if (sectionId === "transactions" && window.loadTransactions) {
            window.loadTransactions();
        }

        if (sectionId === "budget" && window.loadSelectedBudget) {
            window.loadSelectedBudget();
        }
    }

    navLinks.forEach(link => {

        link.addEventListener("click", function () {
            showSection(link.dataset.section);
        });

    });


    // =====================================
    // VIEW ALL BUTTON NAVIGATION
    // =====================================

    document.querySelectorAll("[data-go]").forEach(button => {

        button.addEventListener("click", function () {
            showSection(button.dataset.go);
        });

    });


    // =====================================
    // CURRENT DATE
    // =====================================

    if (currentDateElement) {

        currentDateElement.textContent = new Date().toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

    }


    // =====================================
    // LOAD DASHBOARD SUMMARY
    // =====================================

    async function loadDashboard() {

        if (!getToken()) {
            return;
        }

        try {

            const data = await API.getDashboard();

            const income = Number(data.total_income) || 0;
            const expenses = Number(data.total_expenses) || 0;
            const balance = Number(data.balance) || 0;

            if (totalBalance) {
                totalBalance.textContent = formatCurrency(balance);
            }

            if (totalIncome) {
                totalIncome.textContent = formatCurrency(income);
            }

            if (totalExpenses) {
                totalExpenses.textContent = formatCurrency(expenses);
            }

        } catch (error) {

            console.error("Dashboard loading error:", error);

            if (totalBalance) {
                totalBalance.textContent = "Unavailable";
            }

        }
    }


    // =====================================
    // DASHBOARD CATEGORY CHART
    // =====================================

    async function loadDashboardChart() {

        if (!categoryCanvas || !getToken()) {
            return;
        }

        try {

            const response = await API.getAnalytics();

            const categories = response.category_breakdown || [];

            if (dashboardCategoryChart) {
                dashboardCategoryChart.destroy();
            }

            if (categories.length === 0) {

                dashboardCategoryChart = new Chart(categoryCanvas, {

                    type: "doughnut",

                    data: {
                        labels: ["No expenses yet"],

                        datasets: [{
                            data: [1],
                            backgroundColor: ["#f3dce9"],
                            borderWidth: 0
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
                                enabled: false
                            }
                        }
                    }
                });

                return;
            }

            const labels = categories.map(item => item.category);
            const values = categories.map(item => Number(item.total));

            const colors = [
                "#d94f91",
                "#ad76ad",
                "#159b75",
                "#df526d",
                "#e69b54",
                "#8b79c9",
                "#e7a5c5",
                "#6b9db5",
                "#c47a91",
                "#9b8a9e"
            ];

            dashboardCategoryChart = new Chart(categoryCanvas, {

                type: "doughnut",

                data: {
                    labels: labels,

                    datasets: [{
                        data: values,
                        backgroundColor: colors,
                        borderWidth: 2,
                        borderColor: "#ffffff",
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

        } catch (error) {

            console.error("Dashboard chart error:", error);

        }
    }


    // =====================================
    // SMART SUGGESTIONS
    // =====================================

    async function loadSmartSuggestions() {

        if (!suggestionsContainer || !getToken()) {
            return;
        }

        suggestionsContainer.innerHTML =
            '<p class="empty-state">Loading smart suggestions...</p>';

        try {

            const response = await API.getSmartSuggestions();

            const suggestions = response.suggestions || [];

            if (suggestions.length === 0) {

                suggestionsContainer.innerHTML =
                    '<p class="empty-state">No suggestions available right now.</p>';

                return;
            }

            const icons = {
                info: "💡",
                success: "✅",
                warning: "⚠️",
                danger: "🚨"
            };

            const colors = {
                info: "#ad76ad",
                success: "#159b75",
                warning: "#e69b54",
                danger: "#df526d"
            };

            suggestionsContainer.innerHTML = suggestions.map(item => {

                const type = colors[item.type] ? item.type : "info";
                const icon = icons[type];
                const color = colors[type];

                const title = escapeHTML(item.title || "Smart Suggestion");
                const message = escapeHTML(item.message || "");

                return `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:15px;
                        padding:18px;
                        margin-bottom:12px;
                        background:#fff8fc;
                        border-left:4px solid ${color};
                        border-radius:12px;
                    ">
                        <span style="font-size:25px;">${icon}</span>

                        <div>
                            <h4 style="
                                margin:0 0 7px;
                                color:#302535;
                                font-size:15px;
                            ">${title}</h4>

                            <p style="
                                margin:0;
                                color:#928492;
                                font-size:14px;
                                line-height:1.6;
                            ">${message}</p>
                        </div>
                    </div>
                `;

            }).join("");

        } catch (error) {

            console.error("Smart suggestions error:", error);

            suggestionsContainer.innerHTML =
                '<p class="empty-state">Unable to load suggestions. Please try again later.</p>';

        }
    }


    // =====================================
    // SAFE HTML TEXT
    // =====================================

    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, function (character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];

        });

    }


    // =====================================
    // REFRESH ALL DASHBOARD DATA
    // =====================================

    async function refreshDashboard() {

        await Promise.all([
            loadDashboard(),
            loadDashboardChart(),
            loadSmartSuggestions()
        ]);

    }


    // =====================================
    // REFRESH AFTER DATA CHANGES
    // =====================================

    document.addEventListener("smartspend:dataUpdated", function () {
        refreshDashboard();
    });


    // =====================================
    // INITIAL LOAD
    // =====================================

    if (getToken()) {
        refreshDashboard();
    }


    // =====================================
    // PUBLIC FUNCTIONS
    // =====================================

    window.loadDashboard = loadDashboard;
    window.refreshDashboard = refreshDashboard;
    window.loadSmartSuggestions = loadSmartSuggestions;
    window.showSection = showSection;
    window.openSidebar = openSidebar;
    window.closeSidebar = closeSidebar;

});