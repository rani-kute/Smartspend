/* =========================================
   SMARTSPEND - API CONFIGURATION
========================================= */

const API_BASE_URL = "https://smartspend-jraj.onrender.com/api";

const TOKEN_KEY = "smartspend_token";
const USERNAME_KEY = "smartspend_username";
const EMAIL_KEY = "smartspend_email";


// =========================================
// AUTHENTICATION HELPERS
// =========================================

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(EMAIL_KEY);
}

function getUsername() {
    return localStorage.getItem(USERNAME_KEY) || "User";
}

function saveUser(username, email = "") {
    localStorage.setItem(USERNAME_KEY, username);

    if (email) {
        localStorage.setItem(EMAIL_KEY, email);
    }
}


// =========================================
// API REQUEST HELPER
// =========================================

async function apiRequest(endpoint, options = {}) {

    const token = getToken();

    const headers = {
        ...options.headers
    };

    if (token) {
        headers["Authorization"] = `Token ${token}`;
    }

    if (!(options.body instanceof FormData) && options.body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    try {

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const contentType = response.headers.get("content-type") || "";

        let data = null;

        if (contentType.includes("application/json")) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {

            if (response.status === 401) {
                console.warn("Authentication required or session expired.");
            }

            let errorMessage = "Something went wrong.";

            if (data && typeof data === "object") {

                if (data.detail) {
                    errorMessage = data.detail;
                } else if (data.error) {
                    errorMessage = data.error;
                } else {
                    errorMessage = Object.entries(data)
                        .map(([field, messages]) => {
                            const message = Array.isArray(messages)
                                ? messages.join(", ")
                                : messages;

                            return `${field}: ${message}`;
                        })
                        .join("\n");
                }

            } else if (typeof data === "string" && data) {
                errorMessage = data;
            }

            throw new Error(errorMessage);
        }

        return data;

    } catch (error) {

        if (error instanceof TypeError) {
            throw new Error(
                "Unable to connect to Django server. Please start your backend server."
            );
        }

        throw error;
    }
}


// =========================================
// API METHODS
// =========================================

const API = {

    // Authentication
    register: (userData) => apiRequest("/register/", {
        method: "POST",
        body: JSON.stringify(userData)
    }),

    login: (userData) => apiRequest("/login/", {
        method: "POST",
        body: JSON.stringify(userData)
    }),

    // Transactions
    getTransactions: (params = "") =>
        apiRequest(`/transactions/${params}`),

    addTransaction: (transactionData) =>
        apiRequest("/transactions/", {
            method: "POST",
            body: JSON.stringify(transactionData)
        }),

    updateTransaction: (id, transactionData) =>
        apiRequest(`/transactions/${id}/`, {
            method: "PUT",
            body: JSON.stringify(transactionData)
        }),

    deleteTransaction: (id) =>
        apiRequest(`/transactions/${id}/`, {
            method: "DELETE"
        }),

    // Dashboard
    getDashboard: () =>
        apiRequest("/dashboard/"),

    // Budget
    getBudget: (month, year) =>
        apiRequest(`/budget/?month=${month}&year=${year}`),

    saveBudget: (budgetData) =>
        apiRequest("/budget/", {
            method: "POST",
            body: JSON.stringify(budgetData)
        }),

    // Analytics
    getAnalytics: () =>
        apiRequest("/analytics/"),

    // Smart Expense Suggestions
    getSmartSuggestions: () =>
        apiRequest("/smart-suggestions/")
};


// =========================================
// COMMON HELPERS
// =========================================

function formatCurrency(amount) {

    const value = Number(amount) || 0;

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}


function formatDate(date) {

    if (!date) {
        return "-";
    }

    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


function showMessage(element, message, type = "success") {

    if (!element) {
        return;
    }

    element.textContent = message;
    element.style.color = type === "error" ? "#e45454" : "#16a675";
}


// =========================================
// CURRENT DATE
// =========================================

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}