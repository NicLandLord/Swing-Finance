import { formatCurrency, getTaxSnapshot } from "../lib/finance.js";

function TaxMetricCard({ label, value, helper, accent = "text-white" }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
      <p className="text-xs uppercase tracking-[0.22em] text-mist/55">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${accent}`}>{value}</p>
      {helper ? <p className="mt-1 text-xs text-mist/60">{helper}</p> : null}
    </div>
  );
}

function TaxView({
  appState,
  selectedMonth,
  taxProfileDraft,
  setTaxProfileDraft,
  taxDeclarationDraft,
  setTaxDeclarationDraft,
  actions,
  hidden
}) {
  if (hidden) {
    return null;
  }

  const snapshot = getTaxSnapshot(appState, selectedMonth);

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan/80">Anticipation</p>
        <h2 className="text-2xl font-bold text-white">Impots</h2>
        <p className="max-w-2xl text-sm text-mist/70">
          Estimation locale basee sur ton mois pilote, avec suivi des elements a declarer.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <TaxMetricCard
          label="Revenus du mois"
          value={formatCurrency(snapshot.monthlyIncome)}
          helper={`${selectedMonth} en revenus`}
          accent="text-cyan"
        />
        <TaxMetricCard
          label="Revenus annuels bruts"
          value={formatCurrency(snapshot.annualGrossIncome, 2)}
          helper="Valeur de reference brute"
        />
        <TaxMetricCard
          label="Base imposable estimee"
          value={formatCurrency(snapshot.estimatedTaxableIncome, 2)}
          helper={`${snapshot.taxableIncomeRatio.toFixed(1)}% du brut`}
        />
        <TaxMetricCard
          label="Impot annuel estime"
          value={formatCurrency(snapshot.estimatedAnnualTax, 2)}
          helper="Barème 2025, hypothese 1 part sur base imposable"
          accent="text-gold"
        />
        <TaxMetricCard
          label="Solde estime a payer"
          value={formatCurrency(snapshot.remainingTax, 2)}
          helper={
            snapshot.paymentCount === 1
              ? "Prelevement unique en septembre si le solde reste <= 300 EUR"
              : snapshot.paymentCount === 4
                ? "4 prelevements de septembre a decembre si le solde depasse 300 EUR"
                : "Aucun solde estime"
          }
          accent="text-coral"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.2fr]">
        <div className="space-y-6">
          <div className="panel rounded-[1.75rem] p-5">
            <h3 className="text-lg font-bold text-white">Parametres d&apos;estimation</h3>
            <div className="mt-5 grid gap-4">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-mist/60">
                  Revenus annuels bruts (EUR)
                </span>
                <input
                  className="field"
                  type="number"
                  min="0"
                  step="0.01"
                  value={taxProfileDraft.annualGrossIncome}
                  onChange={(event) =>
                    setTaxProfileDraft((current) => ({ ...current, annualGrossIncome: event.target.value }))
                  }
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-mist/60">
                  Taux de prelevement a la source (%)
                </span>
                <input
                  className="field"
                  type="number"
                  min="0"
                  step="0.1"
                  value={taxProfileDraft.withholdingRate}
                  onChange={(event) =>
                    setTaxProfileDraft((current) => ({ ...current, withholdingRate: event.target.value }))
                  }
                />
              </label>
              <button className="btn-primary" type="button" onClick={actions.saveTaxProfile}>
                Mettre a jour l&apos;estimation
              </button>
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-mist/60">
                Prelevement a la source estime ce mois:{" "}
                <span className="font-semibold text-cyan">{formatCurrency(snapshot.monthlyWithholding)}</span>
              </div>
            </div>
          </div>

          <div className="panel rounded-[1.75rem] p-5">
            <h3 className="text-lg font-bold text-white">Element a declarer</h3>
            <div className="mt-5 grid gap-4">
              <input
                className="field"
                type="text"
                value={taxDeclarationDraft.label}
                onChange={(event) =>
                  setTaxDeclarationDraft((current) => ({ ...current, label: event.target.value }))
                }
                placeholder="Ex: revenu freelance, dons, frais reels"
              />
              <input
                className="field"
                type="number"
                min="0"
                step="0.01"
                value={taxDeclarationDraft.amount}
                onChange={(event) =>
                  setTaxDeclarationDraft((current) => ({ ...current, amount: event.target.value }))
                }
                placeholder="Montant a surveiller"
              />
              <input
                className="field"
                type="text"
                value={taxDeclarationDraft.note}
                onChange={(event) =>
                  setTaxDeclarationDraft((current) => ({ ...current, note: event.target.value }))
                }
                placeholder="Note"
              />
              <button className="btn-primary" type="button" onClick={actions.addTaxDeclaration}>
                Ajouter a la declaration
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="panel rounded-[1.75rem] p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Projection des 4 derniers mois</h3>
                <p className="text-sm text-mist/60">
                  Projection du solde d&apos;impot restant a payer apres PAS, selon la regle de paiement.
                </p>
              </div>
              <p className="text-sm font-semibold text-mist/60">
                {snapshot.paymentCount > 0 ? `${formatCurrency(snapshot.paymentAmount, 2)} / prelevement` : "Aucun prelevement"}
              </p>
            </div>

            <div className="mt-5 grid gap-3">
              {snapshot.lastFourMonths.map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/8 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-white">{item.label}</p>
                      <p className="text-xs text-mist/55">
                        {item.amount > 0 ? "Solde d'impot estime" : "Aucun prelevement"}
                      </p>
                    </div>
                    <p className={`text-lg font-bold ${item.amount > 0 ? "text-coral" : "text-mist/45"}`}>
                      {formatCurrency(item.amount, 2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-[1.75rem] p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Checklist de declaration</h3>
                <p className="text-sm text-mist/60">
                  {snapshot.pendingDeclarations.length} element(s) en attente
                </p>
              </div>
              <p className="text-sm font-semibold text-mist/60">
                {formatCurrency(snapshot.pendingDeclaredAmount)} a verifier
              </p>
            </div>

            <div className="mt-5 space-y-3">
              {(appState.taxDeclarations || []).map((item) => (
                <button
                  key={item.id}
                  className={`w-full rounded-3xl border p-4 text-left transition ${
                    item.done
                      ? "border-lime/20 bg-lime/10"
                      : "border-white/8 bg-white/[0.03] hover:bg-white/[0.05]"
                  }`}
                  type="button"
                  onClick={() => actions.toggleTaxDeclaration(item.id)}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-base font-semibold text-white">{item.label}</p>
                      {item.note ? <p className="mt-1 text-sm text-mist/60">{item.note}</p> : null}
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-base font-bold text-white">{formatCurrency(item.amount || 0)}</p>
                      <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${item.done ? "text-lime" : "text-gold"}`}>
                        {item.done ? "Declare" : "A declarer"}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TaxView;
