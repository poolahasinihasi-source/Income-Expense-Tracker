
// Get HTML elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const filter = document.getElementById("filter");
const errorMessage = document.getElementById("errorMessage");

// Set today's date
date.value = new Date().toISOString().split("T")[0];

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Format money
const formatMoney = (value) =>
    "₹" + value.toFixed(2);

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Calculate summary
function updateSummary() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    totalIncome.textContent = formatMoney(income);
    totalExpense.textContent = formatMoney(expense);
    balance.textContent = formatMoney(income - expense);
}

// Display transactions
function displayTransactions() {

    transactionList.replaceChildren();

    const selectedFilter = filter.value;

    const filteredTransactions = transactions.filter(item =>
        selectedFilter === "all" ||
        item.type === selectedFilter
    );

    if (filteredTransactions.length === 0) {
        const message = document.createElement("p");
        message.textContent =
            transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";

        transactionList.appendChild(message);
        return;
    }

    filteredTransactions.forEach(item => {

        const div = document.createElement("div");
        div.className = `transaction-item ${item.type}`;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent =
            `${item.category} | ${item.date}`;

        const money = document.createElement("h3");
        money.className = "money";

        const sign = item.type === "income" ? "+" : "-";
        money.textContent = sign + formatMoney(item.amount);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        info.append(title, details);
        div.append(info, money, deleteButton);

        transactionList.appendChild(div);
    });
}

// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const desc = description.value.trim();
    const money = Number(amount.value);
    const selectedCategory = category.value;
    const selectedDate = date.value;

    if (!desc || !selectedCategory || !selectedDate ||
        !Number.isFinite(money) || money <= 0) {

        errorMessage.textContent =
            "Please enter valid details and a positive amount.";

        return;
    }

    const transaction = {
        id: crypto.randomUUID(),
        description: desc,
        amount: money,
        type: type.value,
        category: selectedCategory,
        date: selectedDate
    };

    transactions.push(transaction);

    saveTransactions();

    updateSummary();
    displayTransactions();

    form.reset();
    date.value = new Date().toISOString().split("T")[0];

    errorMessage.textContent = "";
});

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();

    updateSummary();
    displayTransactions();
}

// Filter transactions
filter.addEventListener("change", displayTransactions);

// Initial display
updateSummary();
displayTransactions();
