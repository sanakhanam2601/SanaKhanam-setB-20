
// ================================================
// EXPENSE TRACKER - API CONFIGURATION
// ================================================

const API_URL = "http://localhost:8080/api/expenses";

const $ = id => document.getElementById(id);

let expenses = [];
let alertTimer;

document.addEventListener("DOMContentLoaded", loadExpenses);


// ================================================
// API CONNECTION STATUS
// ================================================

function setConnection(online) {

    $("statusDot").className =
        online ? "status-dot online" : "status-dot offline";

    $("statusText").textContent =
        online ? "API connected" : "API unavailable";
}


// ================================================
// ALERT MESSAGES
// ================================================

function showAlert(message, type = "success") {

    $("alertBox").textContent = message;
    $("alertBox").className = `alert ${type}`;

    clearTimeout(alertTimer);

    alertTimer = setTimeout(() => {
        $("alertBox").classList.add("hidden");
    }, 4500);
}


// ================================================
// READ API RESPONSE
// ================================================

async function readResponse(response) {

    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}


// ================================================
// ERROR MESSAGE
// ================================================

function getErrorMessage(data, response) {

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {

        return data.message ||
            data.error ||
            data.detail ||
            `Request failed (${response.status})`;
    }

    return `Request failed (${response.status})`;
}


// ================================================
// HTML SAFETY
// ================================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}


// ================================================
// FORMAT RUPEES
// ================================================

function rupees(value) {

    const n = Number(value);

    return Number.isFinite(n)
        ? new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(n)
        : "₹0";
}


// ================================================
// FORMAT DATE
// ================================================

function formatDate(value) {

    if (!value) return "—";

    const parts = String(value).split("-");

    if (
        parts.length === 3 &&
        parts[0].length === 4 &&
        parts[1].length === 2 &&
        parts[2].length === 2
    ) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    return String(value);
}


// ================================================
// GET - DISPLAY ALL EXPENSES
// ================================================

async function loadExpenses() {

    $("expenseTableBody").innerHTML =
        '<tr><td colspan="7" class="empty">Loading expenses...</td></tr>';

    try {

        const response = await fetch(API_URL, {
            headers: {
                Accept: "application/json"
            }
        });

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!Array.isArray(data)) {
            throw new Error("GET API response should be a JSON array.");
        }

        expenses = data;

        setConnection(true);

        renderAll();

    } catch (error) {

        expenses = [];

        setConnection(false);

        updateStats();

        updateCategorySummary();

        $("expenseTableBody").innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Unable to load expenses.
                    <br><br>
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check whether your Spring Boot application is running at
                    ${escapeHTML(API_URL)}.
                </td>
            </tr>
        `;

        $("recordCount").textContent = "Showing 0 expenses";

        showAlert(error.message, "error");
    }
}


// ================================================
// RENDER ALL DATA
// ================================================

function renderAll() {

    updateStats();

    updateCategorySummary();

    updateCategoryFilter();

    updatePaymentFilter();

    renderTable();
}


// ================================================
// UPDATE DASHBOARD STATISTICS
// ================================================

function updateStats() {

    const total = expenses.reduce(
        (sum, e) => sum + (Number(e.amount) || 0),
        0
    );

    const average = expenses.length
        ? total / expenses.length
        : 0;

    const highest = expenses.reduce(
        (max, e) => Math.max(max, Number(e.amount) || 0),
        0
    );

    $("totalAmount").textContent = rupees(total);

    $("totalTransactions").textContent = expenses.length;

    $("averageExpense").textContent = rupees(average);

    $("highestExpense").textContent = rupees(highest);
}


// ================================================
// CATEGORY BREAKDOWN
// ================================================

function updateCategorySummary() {

    const container = $("categorySummary");

    if (!expenses.length) {

        container.innerHTML = `
            <div class="summary-empty">
                Add expenses to see your spending breakdown.
            </div>
        `;

        return;
    }

    const total = expenses.reduce(
        (sum, e) => sum + (Number(e.amount) || 0),
        0
    );

    const categoryTotals = {};

    expenses.forEach(e => {

        const category = e.category || "Other";

        categoryTotals[category] =
            (categoryTotals[category] || 0) +
            (Number(e.amount) || 0);

    });

    const sorted = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);

    container.innerHTML = sorted.map(([name, amount]) => {

        const percent = total > 0
            ? (amount / total * 100)
            : 0;

        return `
            <div class="category-card">

                <div class="category-name">
                    ${escapeHTML(name)}
                </div>

                <div class="category-amount">
                    ${rupees(amount)}
                </div>

                <div class="category-percent">
                    ${percent.toFixed(1)}% of total spending
                </div>

            </div>
        `;

    }).join("");
}


// ================================================
// CATEGORY FILTER
// ================================================

function updateCategoryFilter() {

    const select = $("categoryFilter");

    const previous = select.value;

    const categories = [
        ...new Set(
            expenses
                .map(e => String(e.category || "").trim())
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    select.innerHTML =
        '<option value="">All categories</option>' +
        categories.map(c =>
            `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`
        ).join("");

    if (categories.includes(previous)) {
        select.value = previous;
    }
}


// ================================================
// PAYMENT MODE FILTER
// ================================================

function updatePaymentFilter() {

    const select = $("paymentFilter");

    const previous = select.value;

    const modes = [
        ...new Set(
            expenses
                .map(e => String(e.paymentMode || "").trim())
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    select.innerHTML =
        '<option value="">All payment modes</option>' +
        modes.map(m =>
            `<option value="${escapeHTML(m)}">${escapeHTML(m)}</option>`
        ).join("");

    if (modes.includes(previous)) {
        select.value = previous;
    }
}


// ================================================
// DISPLAY EXPENSES IN TABLE
// ================================================

function renderTable() {

    const query = $("searchInput").value.trim().toLowerCase();

    const category = $("categoryFilter").value;

    const payment = $("paymentFilter").value;

    const sort = $("sortFilter").value;


    const rows = expenses.filter(e => {

        const searchable = [
            e.title,
            e.category,
            e.description,
            e.paymentMode
        ].join(" ").toLowerCase();

        return searchable.includes(query)
            && (!category || e.category === category)
            && (!payment || e.paymentMode === payment);

    });


    // SORT EXPENSES
    rows.sort((a, b) => {

        if (sort === "amount-asc") {
            return Number(a.amount) - Number(b.amount);
        }

        if (sort === "amount-desc") {
            return Number(b.amount) - Number(a.amount);
        }

        if (sort === "date-asc") {
            return String(a.expenseDate || "")
                .localeCompare(String(b.expenseDate || ""));
        }

        if (sort === "title-asc") {
            return String(a.title || "")
                .localeCompare(String(b.title || ""));
        }

        return String(b.expenseDate || "")
            .localeCompare(String(a.expenseDate || ""));
    });


    if (!rows.length) {

        $("expenseTableBody").innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    No expenses match your search or filters.
                </td>
            </tr>
        `;

    } else {

        $("expenseTableBody").innerHTML = rows.map(e => {

            return `
                <tr>

                    <td>
                        <div class="expense-name">
                            ${escapeHTML(e.title)}
                        </div>

                        <div class="expense-id">
                            ID: ${escapeHTML(e.expenseId)}
                        </div>
                    </td>

                    <td>
                        <span class="category-pill">
                            ${escapeHTML(e.category)}
                        </span>
                    </td>

                    <td>
                        <span class="payment-pill">
                            ${escapeHTML(e.paymentMode)}
                        </span>
                    </td>

                    <td>
                        ${escapeHTML(formatDate(e.expenseDate))}
                    </td>

                    <td class="description-cell">
                        ${escapeHTML(e.description || "—")}
                    </td>

                    <td class="price">
                        ${rupees(e.amount)}
                    </td>

                    <td>
                        <div class="action-group">

                            <button
                                class="action-btn view-btn"
                                data-action="view"
                                data-id="${escapeHTML(e.expenseId)}">
                                View
                            </button>

                            <button
                                class="action-btn edit-btn"
                                data-action="edit"
                                data-id="${escapeHTML(e.expenseId)}">
                                Edit
                            </button>

                            <button
                                class="action-btn delete-btn"
                                data-action="delete"
                                data-id="${escapeHTML(e.expenseId)}">
                                Delete
                            </button>

                        </div>
                    </td>

                </tr>
            `;

        }).join("");

    }

    $("recordCount").textContent =
        `Showing ${rows.length} of ${expenses.length} expenses`;
}


// ================================================
// OPEN ADD EXPENSE FORM
// ================================================

function openAddForm() {

    $("expenseForm").reset();

    $("expenseId").value = "";

    $("modalTitle").textContent = "Add new expense";

    $("saveBtn").textContent = "Save expense";

    $("modalOverlay").classList.remove("hidden");

    $("title").focus();
}


// ================================================
// OPEN EDIT EXPENSE FORM
// ================================================

function openEditForm(id) {

    const e = expenses.find(
        item => String(item.expenseId) === String(id)
    );

    if (!e) {

        showAlert(
            "Expense not found. Refresh the list and try again.",
            "error"
        );

        return;
    }

    $("expenseId").value = e.expenseId;

    $("title").value = e.title ?? "";

    $("amount").value = e.amount ?? "";

    $("category").value = e.category ?? "";

    $("paymentMode").value = e.paymentMode ?? "";

    $("description").value = e.description ?? "";

    $("expenseDate").value = e.expenseDate ?? "";

    $("modalTitle").textContent = "Edit expense";

    $("saveBtn").textContent = "Update expense";

    $("modalOverlay").classList.remove("hidden");

    $("title").focus();
}


// ================================================
// CLOSE FORM
// ================================================

function closeForm() {

    $("modalOverlay").classList.add("hidden");

    $("expenseForm").reset();

    $("expenseId").value = "";
}


// ================================================
// GET FORM DATA
// ================================================

function formData() {

    return {

        title: $("title").value.trim(),

        amount: Number($("amount").value),

        category: $("category").value,

        paymentMode: $("paymentMode").value,

        description: $("description").value.trim(),

        expenseDate: $("expenseDate").value

    };
}


// ================================================
// VALIDATE FORM
// ================================================

function validate(data) {

    if (
        !data.title ||
        !data.category ||
        !data.paymentMode ||
        !data.expenseDate
    ) {
        return "Please complete all required fields.";
    }

    if (
        !Number.isFinite(data.amount) ||
        data.amount <= 0
    ) {
        return "Amount must be greater than zero.";
    }

    if (data.description.length > 500) {
        return "Description cannot exceed 500 characters.";
    }

    return "";
}


// ================================================
// POST AND PUT OPERATIONS
// ================================================

$("expenseForm").addEventListener("submit", async event => {

    event.preventDefault();

    const id = $("expenseId").value;

    const data = formData();

    const validationMessage = validate(data);

    if (validationMessage) {

        showAlert(validationMessage, "error");

        return;
    }

    const editing = Boolean(id);

    $("saveBtn").disabled = true;

    $("saveBtn").textContent =
        editing ? "Updating..." : "Saving...";


    try {

        const response = await fetch(
            editing
                ? `${API_URL}/${encodeURIComponent(id)}`
                : API_URL,
            {
                method: editing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },

                body: JSON.stringify(data)
            }
        );

        const result = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(result, response));
        }

        closeForm();

        await loadExpenses();

        showAlert(
            editing
                ? "Expense updated successfully!"
                : "Expense added successfully!",
            "success"
        );

    } catch (error) {

        showAlert(error.message, "error");

    } finally {

        $("saveBtn").disabled = false;

        $("saveBtn").textContent =
            editing ? "Update expense" : "Save expense";
    }

});


// ================================================
// DELETE EXPENSE
// ================================================

async function deleteExpense(id) {

    const e = expenses.find(
        item => String(item.expenseId) === String(id)
    );

    if (!e) {

        showAlert(
            "Expense not found. Refresh the list and try again.",
            "error"
        );

        return;
    }

    if (!window.confirm(
        `Are you sure you want to delete "${e.title}"?`
    )) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",

                headers: {
                    Accept: "application/json"
                }
            }
        );

        const result = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(result, response));
        }

        await loadExpenses();

        showAlert(
            "Expense deleted successfully!",
            "success"
        );

    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ================================================
// GET EXPENSE BY ID
// ================================================

async function viewExpense(id) {

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                headers: {
                    Accept: "application/json"
                }
            }
        );

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!data || typeof data !== "object") {
            throw new Error("Expense details could not be read.");
        }

        window.alert(

            `EXPENSE DETAILS\n\n` +

            `ID: ${data.expenseId ?? ""}\n` +

            `Title: ${data.title ?? ""}\n` +

            `Amount: ${rupees(data.amount)}\n` +

            `Category: ${data.category ?? ""}\n` +

            `Payment Mode: ${data.paymentMode ?? ""}\n` +

            `Description: ${data.description ?? ""}\n` +

            `Date: ${formatDate(data.expenseDate)}`

        );

    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ================================================
// TABLE ACTION BUTTONS
// ================================================

$("expenseTableBody").addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "view") {
        viewExpense(id);
    }

    if (button.dataset.action === "edit") {
        openEditForm(id);
    }

    if (button.dataset.action === "delete") {
        deleteExpense(id);
    }

});


// ================================================
// BUTTON EVENTS
// ================================================

$("addExpenseBtn").addEventListener("click", openAddForm);

$("refreshBtn").addEventListener("click", loadExpenses);

$("closeModalBtn").addEventListener("click", closeForm);

$("cancelBtn").addEventListener("click", closeForm);


// SEARCH
$("searchInput").addEventListener("input", renderTable);


// FILTERS
$("categoryFilter").addEventListener("change", renderTable);

$("paymentFilter").addEventListener("change", renderTable);

$("sortFilter").addEventListener("change", renderTable);


// CLICK OUTSIDE TO CLOSE MODAL
$("modalOverlay").addEventListener("click", event => {

    if (event.target === $("modalOverlay")) {
        closeForm();
    }

});


// ESCAPE KEY TO CLOSE MODAL
document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        !$("modalOverlay").classList.contains("hidden")
    ) {
        closeForm();
    }

});
