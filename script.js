const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const balanceEl = document.getElementById("balance");

const typeEl = document.getElementById("type");
const amountEl = document.getElementById("amount");
const categoryEl = document.getElementById("category");
const dateEl = document.getElementById("date");

const table = document.getElementById("transactionTable");
const button = document.getElementById("addBtn");
const searchEl = document.getElementById("search");

let editId = null;
let expenseChart = null;

async function loadTransactions() {

    const response = await fetch(
        "http://127.0.0.1:5000/transactions"
    );

    const data = await response.json();

    table.innerHTML = "";

    let income = 0;
    let expense = 0;

    const categoryTotals = {};

    const filteredData = data.filter(transaction =>
        transaction.category
            .toLowerCase()
            .includes(searchEl.value.toLowerCase())
    );

    filteredData.forEach(transaction => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${transaction.type}</td>
            <td>₹${transaction.amount}</td>
            <td>${transaction.category}</td>
            <td>${transaction.date}</td>
            <td>
                <button class="editBtn"
                    onclick="editTransaction(${transaction.id})">
                    Edit
                </button>

                <button class="deleteBtn"
                    onclick="deleteTransaction(${transaction.id})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);

        if (transaction.type === "Income") {
            income += Number(transaction.amount);
        } else {
            expense += Number(transaction.amount);

            if (!categoryTotals[transaction.category]) {
                categoryTotals[transaction.category] = 0;
            }

            categoryTotals[transaction.category] +=
                Number(transaction.amount);
        }
    });

    incomeEl.textContent = `₹${income}`;
    expenseEl.textContent = `₹${expense}`;
    balanceEl.textContent = `₹${income - expense}`;

    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    const chartCanvas = document.getElementById("expenseChart");

    if (chartCanvas) {

        if (expenseChart) {
            expenseChart.destroy();
        }

        const ctx = chartCanvas.getContext("2d");

        expenseChart = new Chart(ctx, {
            type: "pie",
            data: {
                labels: labels,
                datasets: [{
                    data: values
                }]
            }
        });
    }
}

button.addEventListener("click", async () => {

    const transaction = {
        type: typeEl.value,
        amount: amountEl.value,
        category: categoryEl.value,
        date: dateEl.value
    };

    if (editId === null) {

        await fetch(
            "http://127.0.0.1:5000/transactions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(transaction)
            }
        );

    } else {

        await fetch(
            `http://127.0.0.1:5000/transactions/${editId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(transaction)
            }
        );

        editId = null;
        button.textContent = "Add Transaction";
    }

    amountEl.value = "";
    categoryEl.value = "";
    dateEl.value = "";

    loadTransactions();
});

async function editTransaction(id) {

    const response = await fetch(
        "http://127.0.0.1:5000/transactions"
    );

    const data = await response.json();

    const transaction = data.find(
        t => t.id === id
    );

    if (!transaction) return;

    typeEl.value = transaction.type;
    amountEl.value = transaction.amount;
    categoryEl.value = transaction.category;
    dateEl.value = transaction.date;

    editId = id;

    button.textContent = "Update Transaction";
}

async function deleteTransaction(id) {

    await fetch(
        `http://127.0.0.1:5000/transactions/${id}`,
        {
            method: "DELETE"
        }
    );

    loadTransactions();
}

searchEl.addEventListener("keyup", () => {
    loadTransactions();
});

loadTransactions();