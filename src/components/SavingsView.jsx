import { formatCurrency } from "../lib/finance.js";

function SavingsView({
  appState,
  goalDraft,
  setGoalDraft,
  goalContribution,
  setGoalContribution,
  actions,
  hidden
}) {
  if (hidden) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan/80">Allocation</p>
        <h2 className="text-2xl font-bold text-white">Epargne</h2>
        <p className="max-w-2xl text-sm text-mist/70">
          Suis tes objectifs d&apos;epargne et ajoute des contributions manuelles.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.2fr]">
        <div className="panel rounded-[1.75rem] p-5">
          <h3 className="text-lg font-bold text-white">Nouvel objectif</h3>
          <div className="mt-5 grid gap-4">
            <input
              className="field"
              type="text"
              value={goalDraft.name}
              onChange={(event) => setGoalDraft((current) => ({ ...current, name: event.target.value }))}
              placeholder="Nom"
            />
            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              value={goalDraft.target}
              onChange={(event) => setGoalDraft((current) => ({ ...current, target: event.target.value }))}
              placeholder="Cible"
            />
            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              value={goalDraft.current}
              onChange={(event) => setGoalDraft((current) => ({ ...current, current: event.target.value }))}
              placeholder="Deja mis"
            />
            <input
              className="field"
              type="date"
              value={goalDraft.targetDate}
              onChange={(event) => setGoalDraft((current) => ({ ...current, targetDate: event.target.value }))}
            />
            <button className="btn-primary" type="button" onClick={actions.addGoal}>
              Ajouter l&apos;objectif
            </button>
          </div>
        </div>

        <div className="grid gap-4">
          {appState.savingsGoals.map((goal) => {
            const ratio = goal.target > 0 ? (goal.current / goal.target) * 100 : 0;

            return (
              <div key={goal.id} className="panel rounded-[1.75rem] p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xl font-bold text-white">{goal.name}</p>
                    <p className="text-sm text-mist/65">
                      {formatCurrency(goal.current)} / {formatCurrency(goal.target)}
                      {goal.targetDate ? ` - ${goal.targetDate}` : ""}
                    </p>
                  </div>
                  <div className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-gold">
                    {ratio.toFixed(1)}%
                  </div>
                </div>

                <div className="mt-4 progress-track">
                  <div className="progress-fill bg-gradient-to-r from-gold to-cyan" style={{ width: `${Math.min(ratio, 100)}%` }} />
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <input
                    className="field"
                    type="number"
                    min="0"
                    step="0.01"
                    value={goalContribution[goal.id] || ""}
                    onChange={(event) => setGoalContribution((current) => ({ ...current, [goal.id]: event.target.value }))}
                    placeholder="Contribution"
                  />
                  <button className="btn-primary" type="button" onClick={() => actions.addGoalContribution(goal.id)}>
                    Crediter
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SavingsView;
