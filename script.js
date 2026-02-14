let transactions = [];
let budget = 0;
let chart;

// Load Data
window.onload = function () {
    const savedTransactions = localStorage.getItem("transactions");
    const savedBudget = localStorage.getItem("budget");

    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    }

    if (savedBudget) {
        budget = Number(savedBudget);
        document.getElementById("budgetDisplay").innerText = budget;
    }

    updateUI();
};

// Set Budget
function setBudget() {
    budget = Number(document.getElementById("budgetInput").value);
    document.getElementById("budgetDisplay").innerText = budget;
    localStorage.setItem("budget", budget);
}

// Add Transaction
function addTransaction() {

    let desc = document.getElementById("desc").value;
    let amount = Number(document.getElementById("amount").value);
    let type = document.getElementById("type").value;
    let category = document.getElementById("category").value;

    if (desc === "" || amount <= 0) {
        alert("Enter valid details!");
        return;
    }

    transactions.push({ desc, amount, type, category });

    localStorage.setItem("transactions", JSON.stringify(transactions));

    updateUI();

    document.getElementById("desc").value = "";
    document.getElementById("amount").value = "";
}

// Delete Transaction
function deleteTransaction(index) {
    transactions.splice(index, 1);
    localStorage.setItem("transactions", JSON.stringify(transactions));
    updateUI();
}

// Update UI
function updateUI() {

    let list = document.getElementById("transactionList");
    list.innerHTML = "";

    let balance = 0;

    transactions.forEach((t, index) => {

        let div = document.createElement("div");
        div.className = `transaction ${t.type}`;

        div.innerHTML = `
            <div>
                <strong>${t.desc}</strong> (${t.category}) - ₹${t.amount}
            </div>
            <button onclick="deleteTransaction(${index})">❌</button>
        `;

        list.appendChild(div);

        if (t.type === "income") {
            balance += t.amount;
        } else {
            balance -= t.amount;
        }
    });

    document.getElementById("balance").innerText = balance;

    if (balance < 0) {
        alert("⚠ You are overspending!");
    }

    if (budget > 0 && balance > budget) {
        alert("⚠ Budget limit crossed!");
    }

    drawChart();
}

// Draw Expense Chart
function drawChart() {

    let categoryTotals = {};

    transactions.forEach(t => {
        if (t.type === "expense") {
            if (!categoryTotals[t.category]) {
                categoryTotals[t.category] = 0;
            }
            categoryTotals[t.category] += t.amount;
        }
    });

    let labels = Object.keys(categoryTotals);
    let data = Object.values(categoryTotals);

    let ctx = document.getElementById("expenseChart").getContext("2d");

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: data
            }]
        }
    });
}
