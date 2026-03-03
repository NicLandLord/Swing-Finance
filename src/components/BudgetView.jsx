import { useState } from "react";
import { formatCurrency, getAccountById, getMonthTransactions } from "../lib/finance.js";

function BudgetView({
  appState,
  selectedMonth,
  budgetRows,
  transactionDraft,
  setTransactionDraft,
  budgetDraft,
  setBudgetDraft,
  actions,
  hidden
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  if (hidden) {
    return null;
  }

  const incomeCategories = appState.categories.filter((item) => item.type === "income");
  const expenseCategories = appState.categories.filter((item) => item.type === "expense");
  const visibleCategories = transactionDraft.type === "income" ? incomeCategories : expenseCategories;
  const selectedBudgetRow = budgetRows.find((row) => row.category.id === selectedCategoryId) || null;
  const selectedCategoryTransactions = selectedBudgetRow
    ? getMonthTransactions(appState, selectedMonth).filter(
        (transaction) =>
          transaction.type === "expense" && transaction.categoryId === selectedBudgetRow.category.id
      )
    : [];

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan/80">Pilotage mensuel</p>
        <h2 className="text-2xl font-bold text-white">Budget</h2>
        <p className="max-w-2xl text-sm text-mist/70">
          Ajoute tes flux et ajuste les plafonds de depense par categorie.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <div className="panel rounded-[1.75rem] p-5">
          <h3 className="text-lg font-bold text-white">Nouvelle transaction</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <input className="field" type="date" value={transactionDraft.date} onChange={(event) => setTransactionDraft((current) => ({ ...current, date: event.target.value }))} />
            <select
              className="field"
              value={transactionDraft.type}
              onChange={(event) => {
                const nextType = event.target.value;
                const nextCategory = appState.categories.find((item) => item.type === nextType)?.id || "";
                setTransactionDraft((current) => ({ ...current, type: nextType, categoryId: nextCategory }));
              }}
            >
              <option value="expense">Depense</option>
              <option value="income">Revenu</option>
            </select>
            <select
              className="field"
              value={transactionDraft.categoryId}
              onChange={(event) => setTransactionDraft((current) => ({ ...current, categoryId: event.target.value }))}
            >
              {visibleCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              className="field"
              value={transactionDraft.accountId}
              onChange={(event) => setTransactionDraft((current) => ({ ...current, accountId: event.target.value }))}
            >
              {appState.accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              value={transactionDraft.amount}
              onChange={(event) => setTransactionDraft((current) => ({ ...current, amount: event.target.value }))}
              placeholder="Montant"
            />
            <input
              className="field"
              type="text"
              value={transactionDraft.note}
              onChange={(event) => setTransactionDraft((current) => ({ ...current, note: event.target.value }))}
              placeholder="Note"
            />
            <button className="btn-primary md:col-span-2" type="button" onClick={actions.addTransaction}>
              Ajouter la transaction
            </button>
          </div>
        </div>

        <div className="panel rounded-[1.75rem] p-5">
          <h3 className="text-lg font-bold text-white">Plafond categorie</h3>
          <div className="mt-5 grid gap-4">
            <select
              className="field"
              value={budgetDraft.categoryId}
              onChange={(event) => setBudgetDraft((current) => ({ ...current, categoryId: event.target.value }))}
            >
              {expenseCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              value={budgetDraft.limit}
              onChange={(event) => setBudgetDraft((current) => ({ ...current, limit: event.target.value }))}
              placeholder="Limite"
            />
            <button className="btn-primary" type="button" onClick={actions.saveBudgetLimit}>
              Enregistrer le plafond
            </button>
          </div>
        </div>
      </div>

      <div className="panel rounded-[1.75rem] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Suivi par categorie</h3>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-mist/55">{selectedMonth}</span>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {budgetRows.map((row) => (
            <button
              key={row.category.id}
              className={`rounded-3xl p-4 text-left transition ${
                selectedCategoryId === row.category.id
                  ? "bg-cyan/10 ring-1 ring-cyan/30"
                  : "bg-white/5 hover:bg-white/10"
              }`}
              type="button"
              onClick={() =>
                setSelectedCategoryId((current) =>
                  current === row.category.id ? "" : row.category.id
                )
              }
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-base font-semibold text-white">{row.category.name}</p>
                  <p className="text-xs text-mist/60">
                    {formatCurrency(row.spent)} / {formatCurrency(row.limit)}
                  </p>
                </div>
                <div className="rounded-full bg-white/5 px-3 py-1 text-xs font-bold text-mist/75">
                  {row.ratio.toFixed(1)}%
                </div>
              </div>
              <div className="mt-4 progress-track">
                <div
                  className={`progress-fill ${row.ratio > 100 ? "bg-coral" : row.ratio > 75 ? "bg-gold" : "bg-cyan"}`}
                  style={{ width: `${Math.min(row.ratio || 0, 100)}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedBudgetRow ? (
        <div className="panel rounded-[1.75rem] p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">
                Historique du mois - {selectedBudgetRow.category.name}
              </h3>
              <p className="text-sm text-mist/60">
                {selectedCategoryTransactions.length} transaction(s) sur {selectedMonth}
              </p>
            </div>
            <p className="text-sm font-semibold text-mist/65">
              {formatCurrency(selectedBudgetRow.spent)} depenses pour{" "}
              {formatCurrency(selectedBudgetRow.limit)} de plafond
            </p>
          </div>

          {selectedCategoryTransactions.length > 0 ? (
            <div className="mt-5 overflow-x-auto rounded-3xl border border-white/8 bg-white/[0.03]">
              <table className="min-w-full divide-y divide-white/8 text-sm">
                <thead className="bg-white/[0.03] text-left text-xs font-semibold uppercase tracking-[0.18em] text-mist/55">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Compte</th>
                    <th className="px-4 py-3">Note</th>
                    <th className="px-4 py-3 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {selectedCategoryTransactions.map((transaction) => {
                    const account = getAccountById(appState, transaction.accountId);

                    return (
                      <tr key={transaction.id}>
                        <td className="px-4 py-3 text-mist/70">{transaction.date}</td>
                        <td className="px-4 py-3 text-white">{account?.name || "Compte"}</td>
                        <td className="px-4 py-3 text-mist/65">
                          {transaction.note || "Sans note"}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-coral">
                          {formatCurrency(transaction.amount, 2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5 rounded-3xl border border-white/8 bg-white/[0.03] p-5 text-sm text-mist/60">
              Aucune depense enregistree pour cette categorie sur ce mois.
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}

export default BudgetView;
