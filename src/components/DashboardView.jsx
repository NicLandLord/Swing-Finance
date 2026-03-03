import { formatCurrency, getAccountById, getCategoryById } from "../lib/finance.js";

function SectionTitle() {
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan/80">Vue globale</p>
      <h2 className="text-2xl font-bold text-white">Dashboard</h2>
      <p className="max-w-2xl text-sm text-mist/70">
        Lecture rapide du mois: budget, cash et epargne affectee.
      </p>
    </div>
  );
}

function MetricCard({ label, value, helper, accent }) {
  return (
    <div className="metric-card">
      <p className="text-xs uppercase tracking-[0.22em] text-mist/55">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className={`text-3xl font-bold ${accent}`}>{value}</p>
        <span className="text-xs text-mist/60">{helper}</span>
      </div>
    </div>
  );
}

function DashboardView({ appState, budgetRows, metrics, monthTransactions, hidden }) {
  if (hidden) {
    return null;
  }

  return (
    <section className="space-y-6">
      <SectionTitle />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Reste a vivre"
          value={formatCurrency(metrics.remaining)}
          helper={`${formatCurrency(metrics.income)} revenus`}
          accent={metrics.remaining >= 0 ? "text-cyan" : "text-coral"}
        />
        <MetricCard
          label="Depenses"
          value={formatCurrency(metrics.expenses)}
          helper={`${formatCurrency(metrics.cash)} cash`}
          accent="text-white"
        />
        <MetricCard
          label="Epargne ciblee"
          value={formatCurrency(metrics.savingsCommitted)}
          helper={`${metrics.savingsRatio.toFixed(1)}%`}
          accent="text-gold"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="panel rounded-[1.75rem] p-5">
          <h3 className="text-lg font-bold text-white">Execution budgetaire</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-mist/55">Comptes liquides</p>
              <div className="mt-4 space-y-3">
                {appState.accounts.map((account) => (
                  <div key={account.id} className="rounded-2xl bg-white/5 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-white">{account.name}</p>
                      <p className="text-lg font-bold text-white">{formatCurrency(account.balance)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-mist/55">Top categories</p>
              <div className="mt-4 space-y-4">
                {budgetRows.slice(0, 4).map((row) => (
                  <div key={row.category.id} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-white">{row.category.name}</span>
                      <span className="text-mist/65">
                        {formatCurrency(row.spent)} / {formatCurrency(row.limit)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${row.ratio > 100 ? "bg-coral" : row.ratio > 75 ? "bg-gold" : "bg-cyan"}`}
                        style={{ width: `${Math.min(row.ratio || 0, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="panel rounded-[1.75rem] p-5">
          <h3 className="text-lg font-bold text-white">Dernieres transactions</h3>
          <div className="mt-5 space-y-3">
            {monthTransactions.slice(0, 6).map((transaction) => {
              const category = getCategoryById(appState, transaction.categoryId);
              const account = getAccountById(appState, transaction.accountId);
              const isExpense = transaction.type === "expense";

              return (
                <div key={transaction.id} className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{transaction.note || category?.name || "Transaction"}</p>
                    <p className="text-xs text-mist/60">
                      {transaction.date} - {category?.name || "Sans categorie"} - {account?.name || "Compte"}
                    </p>
                  </div>
                  <span className={isExpense ? "font-bold text-coral" : "font-bold text-cyan"}>
                    {isExpense ? "-" : "+"}
                    {formatCurrency(transaction.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default DashboardView;
