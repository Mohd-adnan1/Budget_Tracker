// Renamed this to balanceEl to avoid conflicting with the total balance variable later
const balanceEl = document.getElementById("balance");
const IncomeAmt = document.getElementById("income-amount");
const ExpenseAmt = document.getElementById("expense-amount");
const TxnformEL = document.getElementById("transaction-form");
const desc_Elem = document.getElementById("description");
const Amount = document.getElementById("amount");
const Txnlist = document.getElementById("transaction-list");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

TxnformEL.addEventListener("submit", addTransaction);

function addTransaction(e) {
  e.preventDefault();

  const desc = desc_Elem.value.trim();
  const amt = parseFloat(Amount.value.trim());

  // Fixed logic: amount can now be negative for expenses (amt === 0 is the only invalid state)
  if (desc === "" || isNaN(amt) || amt === 0) {
    alert("Please enter a valid description and amount.");
    return;
  }

  const transaction = {
    id: Date.now(),
    description: desc,
    amount: amt,
  };

  transactions.push(transaction);

  localStorage.setItem("transactions", JSON.stringify(transactions));

  UpdateTransactionList();
  UpdateSummary();

  TxnformEL.reset();
}

function UpdateTransactionList() {
  Txnlist.innerHTML = "";
  const sortedTransactions = [...transactions].reverse();
  sortedTransactions.forEach((transaction) => {
    const transactionEl = createTransactionElement(transaction);
    Txnlist.appendChild(transactionEl);
  });
}

function createTransactionElement(transaction) {
  const li = document.createElement("li");

  // Apply both the 'transaction' class AND the 'income/expense' class
  li.classList.add("transaction");
  li.classList.add(transaction.amount >= 0 ? "income" : "expense");

  // Removed the extra '$' sign since formatCurrency already adds it
  // Fixed the broken quotes in the delete button onclick handler
  li.innerHTML = `
        <span class="description">${transaction.description}</span>
        <span class="amount">${formatCurrency(transaction.amount)}</span>
        <button class="delete-btn" onclick="removeTransaction(${
          transaction.id
        })">X</button>
    `;
  return li;
}

function UpdateSummary() {
  const totalBalance = transactions.reduce(
    (acc, transaction) => acc + transaction.amount,
    0
  );

  const income = transactions
    .filter((transaction) => transaction.amount > 0)
    .reduce((acc, transaction) => acc + transaction.amount, 0);

  const expenses = transactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((acc, transaction) => acc + transaction.amount, 0);

  // Use textContent with a lowercase 't' and map it to the correct element
  balanceEl.textContent = formatCurrency(totalBalance);
  IncomeAmt.textContent = formatCurrency(income);
  ExpenseAmt.textContent = formatCurrency(expenses);
}

function formatCurrency(number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(number);
}

// Ensure this is attached to the global window object so the inline HTML onclick can find it
window.removeTransaction = function (id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  localStorage.setItem("transactions", JSON.stringify(transactions));

  UpdateSummary();
  UpdateTransactionList();
};

UpdateSummary();
UpdateTransactionList();
