import { useEffect, useMemo, useState } from "react";

const TRANS_STORAGE_KEY = "civix.transactions";

const defaultTransactions = [
  { id: "1", type: "credit", amount: 100, description: "Salary" },
  { id: "2", type: "debit", amount: 50, description: "Groceries" },
];

const TransPage = () => {
  const [transactions, setTransactions] = useState(() => {
    const raw = localStorage.getItem(TRANS_STORAGE_KEY);
    if (!raw) return defaultTransactions;

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : defaultTransactions;
    } catch {
      return defaultTransactions;
    }
  });
  const [newTransaction, setNewTransaction] = useState({
    type: "credit",
    amount: "",
    description: "",
  });

  const totals = useMemo(() => {
    const credit = transactions
      .filter((transaction) => transaction.type === "credit")
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

    const debit = transactions
      .filter((transaction) => transaction.type === "debit")
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

    return { credit, debit, remaining: credit - debit };
  }, [transactions]);

  const addTransaction = (event) => {
    event.preventDefault();

    if (!newTransaction.amount || !newTransaction.description) return;

    setTransactions((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        ...newTransaction,
        amount: Number(newTransaction.amount),
      },
    ]);

    setNewTransaction({ type: "credit", amount: "", description: "" });
  };

  const deleteTransaction = (transactionId) => {
    setTransactions((prev) => prev.filter((item) => item.id !== transactionId));
  };

  useEffect(() => {
    localStorage.setItem(TRANS_STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  return (
    <main className="page dashboard-layout">
      <header className="dashboard-head">
        <div className="header-stack">
          <p className="page-kicker">Transactions</p>
          <h1 className="page-title">Financial ledger</h1>
          <p className="page-copy">
            A focused view for project cash flow, credit, and debit review.
          </p>
        </div>
      </header>

      <section className="metrics-grid">
        <article className="metric-card">
          <p className="metric-label">Credit</p>
          <div className="metric-value">${totals.credit}</div>
          <p className="metric-note">Incoming value</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Debit</p>
          <div className="metric-value">${totals.debit}</div>
          <p className="metric-note">Outgoing value</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Balance</p>
          <div className="metric-value">${totals.remaining}</div>
          <p className="metric-note">Net position</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Entries</p>
          <div className="metric-value">{transactions.length}</div>
          <p className="metric-note">Tracked records</p>
        </article>
      </section>

      <section className="ledger-grid">
        <div className="panel">
          <div className="header-stack">
            <p className="section-kicker">Ledger</p>
            <h2 className="section-title">Transaction history</h2>
          </div>

          <div className="columns-2" style={{ marginTop: 16 }}>
            <div>
              <p className="section-kicker">Credit</p>
              <div className="ledger-list" style={{ marginTop: 12 }}>
                {transactions
                  .filter((item) => item.type === "credit")
                  .map((item) => (
                    <div key={item.id} className="ledger-row">
                      <div>
                        <strong>{item.description}</strong>
                        <p className="secondary-copy">Income entry</p>
                      </div>
                      <div className="ledger-row-actions">
                        <span className="ledger-amount ledger-amount--credit">+${item.amount}</span>
                        <button
                          type="button"
                          className="btn--ghost btn--danger"
                          onClick={() => deleteTransaction(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <p className="section-kicker">Debit</p>
              <div className="ledger-list" style={{ marginTop: 12 }}>
                {transactions
                  .filter((item) => item.type === "debit")
                  .map((item) => (
                    <div key={item.id} className="ledger-row">
                      <div>
                        <strong>{item.description}</strong>
                        <p className="secondary-copy">Expense entry</p>
                      </div>
                      <div className="ledger-row-actions">
                        <span className="ledger-amount ledger-amount--debit">-${item.amount}</span>
                        <button
                          type="button"
                          className="btn--ghost btn--danger"
                          onClick={() => deleteTransaction(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        <form className="form" onSubmit={addTransaction}>
          <div className="header-stack">
            <p className="section-kicker">Add entry</p>
            <h2 className="section-title" style={{ fontSize: "1.25rem" }}>
              New transaction
            </h2>
          </div>
          <select
            className="field-select"
            value={newTransaction.type}
            onChange={(event) => setNewTransaction({ ...newTransaction, type: event.target.value })}
          >
            <option value="credit">Credit</option>
            <option value="debit">Debit</option>
          </select>
          <input
            className="field-input"
            placeholder="Amount"
            type="number"
            value={newTransaction.amount}
            onChange={(event) =>
              setNewTransaction({ ...newTransaction, amount: event.target.value })
            }
          />
          <input
            className="field-input"
            placeholder="Description"
            value={newTransaction.description}
            onChange={(event) =>
              setNewTransaction({ ...newTransaction, description: event.target.value })
            }
          />
          <button type="submit" className="btn btn--block">
            Add Transaction
          </button>
        </form>
      </section>
    </main>
  );
};

export default TransPage;
