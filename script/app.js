const form = document.getElementById("transaction-form");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");

const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filter");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editId = null;

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function updateSummary() {
    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    const balance = income - expense;

    balanceEl.textContent = `₹${balance.toFixed(2)}`;
    incomeEl.textContent = `₹${income.toFixed(2)}`;
    expenseEl.textContent = `₹${expense.toFixed(2)}`;
}

function displayTransactions() {
    transactionList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const filter = filterInput.value;

    const filteredTransactions = transactions.filter(transaction => {
        const matchSearch = transaction.title
            .toLowerCase()
            .includes(searchText);

        const matchFilter =
            filter === "all" || transaction.type === filter;

        return matchSearch && matchFilter;
    });

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            `<div class="empty">No Transactions Found</div>`;
        updateSummary();
        return;
    }

    filteredTransactions.forEach(transaction => {
        const div = document.createElement("div");

        div.className = `transaction ${transaction.type}`;

        div.innerHTML = `
            <div class="transaction-details">
                <h4>${transaction.title}</h4>
                <p>${transaction.category} | ${transaction.date}</p>
            </div>

            <div class="transaction-info">
                <span class="amount">
                    ${transaction.type === "income" ? "+" : "-"}₹${transaction.amount.toFixed(2)}
                </span>

                <button onclick="editTransaction(${transaction.id})">
                    Edit
                </button>

                <button onclick="deleteTransaction(${transaction.id})">
                    Delete
                </button>
            </div>
        `;

        transactionList.appendChild(div);
    });

    updateSummary();
}

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const transaction = {
        id: editId || Date.now(),
        title: titleInput.value,
        amount: Number(amountInput.value),
        category: categoryInput.value,
        date: dateInput.value,
        type: typeInput.value
    };

    if (editId) {
        transactions = transactions.map(item =>
            item.id === editId ? transaction : item
        );
        editId = null;
    } else {
        transactions.push(transaction);
    }

    saveTransactions();
    displayTransactions();
    form.reset();
});

function deleteTransaction(id) {
    if (!confirm("Delete this transaction?")) return;

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();
    displayTransactions();
}

function editTransaction(id) {
    const transaction = transactions.find(
        transaction => transaction.id === id
    );

    titleInput.value = transaction.title;
    amountInput.value = transaction.amount;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;
    typeInput.value = transaction.type;

    editId = id;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

searchInput.addEventListener("input", displayTransactions);
filterInput.addEventListener("change", displayTransactions);

displayTransactions();