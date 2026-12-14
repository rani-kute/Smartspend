/* =========================================
   SMARTSPEND - TRANSACTION MANAGEMENT
   Add, Edit, Delete, Search & Filter
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const transactionForm = document.getElementById("transactionForm");
    const transactionModal = document.getElementById("transactionModal");

    const transactionList = document.getElementById("transactionList");
    const recentTransactions = document.getElementById("recentTransactions");

    const addTransactionBtn = document.getElementById("addTransactionBtn");
    const transactionAddBtn = document.getElementById("transactionAddBtn");

    const closeModal = document.getElementById("closeModal");
    const cancelTransaction = document.getElementById("cancelTransaction");

    const searchInput = document.getElementById("searchTransaction");
    const filterType = document.getElementById("filterType");
    const filterCategory = document.getElementById("filterCategory");

    const transactionMessage = document.getElementById("transactionMessage");


    // =====================================
    // HTML SAFETY
    // =====================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];
        });
    }


    // =====================================
    // MODAL CONTROLS
    // =====================================

    function openTransactionModal(transaction = null) {

        if (!transactionModal || !transactionForm) {
            return;
        }

        transactionForm.reset();

        const idField = document.getElementById("transactionId");
        const titleField = document.getElementById("transactionTitle");
        const amountField = document.getElementById("transactionAmount");
        const typeField = document.getElementById("transactionType");
        const categoryField = document.getElementById("transactionCategory");
        const dateField = document.getElementById("transactionDate");
        const descriptionField = document.getElementById("transactionDescription");
        const modalTitle = document.getElementById("modalTitle");

        if (transaction) {

            modalTitle.textContent = "Edit Transaction";

            idField.value = transaction.id;
            titleField.value = transaction.title;
            amountField.value = transaction.amount;
            typeField.value = transaction.transaction_type;
            categoryField.value = transaction.category;
            dateField.value = transaction.date;
            descriptionField.value = transaction.description || "";

        } else {

            modalTitle.textContent = "Add Transaction";

            idField.value = "";
            typeField.value = "expense";
            dateField.value = getTodayDate();

        }

        showMessage(transactionMessage, "");

        transactionModal.classList.add("show");
    }


    function closeTransactionModal() {

        if (transactionModal) {
            transactionModal.classList.remove("show");
        }

        if (transactionForm) {
            transactionForm.reset();
        }

        showMessage(transactionMessage, "");
    }


    if (addTransactionBtn) {
        addTransactionBtn.addEventListener("click", function () {
            openTransactionModal();
        });
    }

    if (transactionAddBtn) {
        transactionAddBtn.addEventListener("click", function () {
            openTransactionModal();
        });
    }

    if (closeModal) {
        closeModal.addEventListener("click", closeTransactionModal);
    }

    if (cancelTransaction) {
        cancelTransaction.addEventListener("click", closeTransactionModal);
    }

    if (transactionModal) {
        transactionModal.addEventListener("click", function (event) {
            if (event.target === transactionModal) {
                closeTransactionModal();
            }
        });
    }


    // =====================================
    // TRANSACTION TABLE
    // =====================================

    function createTransactionRow(transaction, showActions = false) {

        const type = transaction.transaction_type;
        const isIncome = type === "income";

        const amountClass = isIncome ? "income-text" : "expense-text";
        const badgeClass = isIncome ? "income" : "expense";

        const amountSign = isIncome ? "+" : "-";

        const amount = formatCurrency(transaction.amount);

        const title = escapeHTML(transaction.title);
        const category = escapeHTML(transaction.category);
        const date = escapeHTML(formatDate(transaction.date));

        let actions = "";

        if (showActions) {
            actions = `
                <td>
                    <button
                        class="action-btn edit-transaction"
                        data-id="${Number(transaction.id)}"
                    >
                        Edit
                    </button>

                    <button
                        class="action-btn delete delete-transaction"
                        data-id="${Number(transaction.id)}"
                    >
                        Delete
                    </button>
                </td>
            `;
        }

        return `
            <tr>
                <td><strong>${title}</strong></td>
                <td>${category}</td>
                <td>${date}</td>
                <td>
                    <span class="type-badge ${badgeClass}">
                        ${isIncome ? "Income" : "Expense"}
                    </span>
                </td>
                <td class="${amountClass}">
                    ${amountSign}${amount}
                </td>
                ${actions}
            </tr>
        `;
    }


    // =====================================
    // LOAD TRANSACTIONS
    // =====================================

    let allTransactions = [];

    async function loadTransactions() {

        if (!getToken()) {
            return;
        }

        try {

            const response = await API.getTransactions();

            allTransactions = Array.isArray(response)
                ? response
                : response.results || [];

            renderTransactionList();
            renderRecentTransactions();

            return allTransactions;

        } catch (error) {

            console.error("Transaction loading error:", error);

            if (transactionList) {
                transactionList.innerHTML = `
                    <tr>
                        <td colspan="6" class="empty-state">
                            Unable to load transactions.
                        </td>
                    </tr>
                `;
            }

            if (recentTransactions) {
                recentTransactions.innerHTML = `
                    <tr>
                        <td colspan="5" class="empty-state">
                            Unable to load transactions.
                        </td>
                    </tr>
                `;
            }
        }
    }


    // =====================================
    // RENDER ALL TRANSACTIONS
    // =====================================

    function renderTransactionList() {

        if (!transactionList) {
            return;
        }

        const search = searchInput?.value.trim().toLowerCase() || "";
        const type = filterType?.value || "";
        const category = filterCategory?.value || "";

        const filtered = allTransactions.filter(function (transaction) {

            const matchesSearch =
                transaction.title.toLowerCase().includes(search);

            const matchesType =
                !type || transaction.transaction_type === type;

            const matchesCategory =
                !category || transaction.category.toLowerCase() === category.toLowerCase();

            return matchesSearch && matchesType && matchesCategory;
        });

        if (filtered.length === 0) {

            transactionList.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        No transactions found.
                    </td>
                </tr>
            `;

            return;
        }

        transactionList.innerHTML = filtered
            .map(transaction => createTransactionRow(transaction, true))
            .join("");
    }


    // =====================================
    // RENDER RECENT TRANSACTIONS
    // =====================================

    function renderRecentTransactions() {

        if (!recentTransactions) {
            return;
        }

        const recent = allTransactions.slice(0, 5);

        if (recent.length === 0) {

            recentTransactions.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        No transactions available.
                    </td>
                </tr>
            `;

            return;
        }

        recentTransactions.innerHTML = recent
            .map(transaction => createTransactionRow(transaction, false))
            .join("");
    }


    // =====================================
    // ADD / UPDATE TRANSACTION
    // =====================================

    if (transactionForm) {

        transactionForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const id = document.getElementById("transactionId").value;

            const transactionData = {
                title: document.getElementById("transactionTitle").value.trim(),

                amount: document.getElementById("transactionAmount").value,

                transaction_type: document.getElementById("transactionType").value,

                category: document.getElementById("transactionCategory").value,

                date: document.getElementById("transactionDate").value,

                description: document.getElementById("transactionDescription").value.trim()
            };

            if (
                !transactionData.title ||
                !transactionData.amount ||
                Number(transactionData.amount) <= 0 ||
                !transactionData.category ||
                !transactionData.date
            ) {
                showMessage(
                    transactionMessage,
                    "Please enter valid transaction details.",
                    "error"
                );

                return;
            }

            const submitButton = transactionForm.querySelector('[type="submit"]');

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Saving...";
            }

            try {

                if (id) {

                    await API.updateTransaction(id, transactionData);

                    showMessage(
                        transactionMessage,
                        "Transaction updated successfully!"
                    );

                } else {

                    await API.addTransaction(transactionData);

                    showMessage(
                        transactionMessage,
                        "Transaction added successfully!"
                    );
                }

                await loadTransactions();

                document.dispatchEvent(new Event("smartspend:dataUpdated"));

                setTimeout(closeTransactionModal, 500);

            } catch (error) {

                showMessage(
                    transactionMessage,
                    error.message || "Unable to save transaction.",
                    "error"
                );

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "Save Transaction";
                }
            }

        });

    }


    // =====================================
    // EDIT / DELETE BUTTONS
    // =====================================

    if (transactionList) {

        transactionList.addEventListener("click", async function (event) {

            const editButton = event.target.closest(".edit-transaction");
            const deleteButton = event.target.closest(".delete-transaction");

            if (editButton) {

                const id = Number(editButton.dataset.id);

                const transaction = allTransactions.find(item => item.id === id);

                if (transaction) {
                    openTransactionModal(transaction);
                }

            }


            if (deleteButton) {

                const id = Number(deleteButton.dataset.id);

                const confirmDelete = confirm(
                    "Are you sure you want to delete this transaction?"
                );

                if (!confirmDelete) {
                    return;
                }

                deleteButton.disabled = true;

                try {

                    await API.deleteTransaction(id);

                    await loadTransactions();

                    document.dispatchEvent(new Event("smartspend:dataUpdated"));

                } catch (error) {

                    alert(error.message || "Unable to delete transaction.");

                    deleteButton.disabled = false;
                }

            }

        });

    }


    // =====================================
    // SEARCH & FILTER EVENTS
    // =====================================

    if (searchInput) {
        searchInput.addEventListener("input", renderTransactionList);
    }

    if (filterType) {
        filterType.addEventListener("change", renderTransactionList);
    }

    if (filterCategory) {
        filterCategory.addEventListener("change", renderTransactionList);
    }


    // =====================================
    // INITIAL LOAD
    // =====================================

    if (getToken()) {
        loadTransactions();
    }


    // Make functions available to other scripts
    window.loadTransactions = loadTransactions;
    window.getAllTransactions = function () {
        return [...allTransactions];
    };

});