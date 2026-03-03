function ShellFrame({ selectedMonth, views, view, setView, status, actions }) {
  async function onImport(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      await actions.importData(file);
    } catch (error) {
      console.error(error);
    } finally {
      event.target.value = "";
    }
  }

  return (
    <header className="panel rounded-[2rem] p-5 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <span className="inline-flex rounded-full border border-cyan/20 bg-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-cyan">
            Local only finance
          </span>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Swing Finance</h1>
            <p className="mt-2 max-w-2xl text-sm text-mist/70 sm:text-base">
              App 100% locale en React, Tailwind et localStorage pour budget, epargne et PEA.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-mist/60">Mois pilote</span>
            <input
              className="field"
              type="month"
              value={selectedMonth}
              onChange={(event) => actions.setMonth(event.target.value)}
            />
          </label>

          <button className="btn-secondary" type="button" onClick={actions.exportData}>
            Export JSON
          </button>

          <label className="btn-secondary flex items-center justify-center">
            Import JSON
            <input className="hidden" type="file" accept="application/json" onChange={onImport} />
          </label>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-white/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex flex-wrap gap-2">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-pill ${view === item.id ? "active" : ""}`}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          {status ? <span className="text-sm text-cyan">{status}</span> : null}
          <button className="btn-secondary" type="button" onClick={actions.resetData}>
            Recharger l&apos;exemple
          </button>
        </div>
      </div>
    </header>
  );
}

export default ShellFrame;
