import { useEffect, useState } from "react";
import ShellFrame from "./components/ShellFrame.jsx";
import DashboardView from "./components/DashboardView.jsx";
import BudgetView from "./components/BudgetView.jsx";
import SavingsView from "./components/SavingsView.jsx";
import TaxView from "./components/TaxView.jsx";
import {
  getBudgetRows,
  getDashboardMetrics,
  getMonthTransactions
} from "./lib/finance.js";
import {
  exportAppState,
  importAppState,
  loadAppState,
  resetAppState,
  saveAppState
} from "./lib/storage.js";

const views = [
  { id: "dashboard", label: "Dashboard" },
  { id: "budget", label: "Budget" },
  { id: "savings", label: "Epargne" },
  { id: "tax", label: "Impots" }
];

const initialState = loadAppState();
const firstExpense = initialState.categories.find((item) => item.type === "expense")?.id || "";
const firstAccount = initialState.accounts[0]?.id || "";
let statusTimer = 0;

function buildId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function App() {
  const [view, setView] = useState("dashboard");
  const [appState, setAppState] = useState(initialState);
  const [status, setStatus] = useState("");
  const [transactionDraft, setTransactionDraft] = useState({
    date: `${initialState.selectedMonth}-15`,
    type: "expense",
    categoryId: firstExpense,
    accountId: firstAccount,
    amount: "",
    note: ""
  });
  const [budgetDraft, setBudgetDraft] = useState({ categoryId: firstExpense, limit: "" });
  const [goalDraft, setGoalDraft] = useState({ name: "", target: "", current: "", targetDate: "" });
  const [goalContribution, setGoalContribution] = useState({});
  const [taxProfileDraft, setTaxProfileDraft] = useState({
    annualGrossIncome: String(initialState.taxProfile?.annualGrossIncome ?? 42415.8),
    withholdingRate: String(initialState.taxProfile?.withholdingRate ?? 0)
  });
  const [taxDeclarationDraft, setTaxDeclarationDraft] = useState({
    label: "",
    amount: "",
    note: ""
  });

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  useEffect(() => {
    setTransactionDraft((current) => ({ ...current, date: `${appState.selectedMonth}-15` }));
  }, [appState.selectedMonth]);

  useEffect(() => {
    setTaxProfileDraft({
      annualGrossIncome: String(appState.taxProfile?.annualGrossIncome ?? 42415.8),
      withholdingRate: String(appState.taxProfile?.withholdingRate ?? 0)
    });
  }, [appState.taxProfile]);

  function flash(message) {
    setStatus(message);
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => setStatus(""), 2200);
  }

  const selectedMonth = appState.selectedMonth;
  const budgetRows = getBudgetRows(appState, selectedMonth);
  const metrics = getDashboardMetrics(appState, selectedMonth);
  const monthTransactions = getMonthTransactions(appState, selectedMonth);

  const actions = {
    setMonth: (month) => setAppState((current) => ({ ...current, selectedMonth: month })),
    exportData: () => exportAppState(appState),
    importData: async (file) => {
      try {
        const next = await importAppState(file);
        setAppState(next);
        flash("Sauvegarde importee.");
      } catch (error) {
        flash("Import invalide.");
        throw error;
      }
    },
    resetData: () => {
      setAppState(resetAppState());
      flash("Exemple recharge.");
    },
    addTransaction: () => {
      const amount = Number(transactionDraft.amount);
      if (!transactionDraft.categoryId || !transactionDraft.accountId || !amount) {
        flash("Transaction incomplete.");
        return;
      }
      setAppState((current) => ({
        ...current,
        transactions: [{ id: buildId("tx"), ...transactionDraft, amount }, ...current.transactions]
      }));
      setTransactionDraft((current) => ({ ...current, amount: "", note: "" }));
      flash("Transaction ajoutee.");
    },
    saveBudgetLimit: () => {
      const limit = Number(budgetDraft.limit);
      if (!budgetDraft.categoryId || !limit) {
        flash("Budget incomplet.");
        return;
      }
      setAppState((current) => {
        const existing = current.budgetLimits.find(
          (item) => item.month === current.selectedMonth && item.categoryId === budgetDraft.categoryId
        );
        const budgetLimits = existing
          ? current.budgetLimits.map((item) => (item.id === existing.id ? { ...item, limit } : item))
          : [
              ...current.budgetLimits,
              { id: buildId("budget"), month: current.selectedMonth, categoryId: budgetDraft.categoryId, limit }
            ];
        return { ...current, budgetLimits };
      });
      setBudgetDraft((current) => ({ ...current, limit: "" }));
      flash("Plafond enregistre.");
    },
    addGoal: () => {
      const target = Number(goalDraft.target);
      const currentValue = Number(goalDraft.current || 0);
      if (!goalDraft.name.trim() || !target) {
        flash("Objectif incomplet.");
        return;
      }
      setAppState((current) => ({
        ...current,
        savingsGoals: [...current.savingsGoals, { id: buildId("goal"), ...goalDraft, target, current: currentValue }]
      }));
      setGoalDraft({ name: "", target: "", current: "", targetDate: "" });
      flash("Objectif ajoute.");
    },
    addGoalContribution: (goalId) => {
      const amount = Number(goalContribution[goalId] || 0);
      if (!amount) {
        flash("Contribution vide.");
        return;
      }
      setAppState((current) => ({
        ...current,
        savingsGoals: current.savingsGoals.map((goal) =>
          goal.id === goalId ? { ...goal, current: goal.current + amount } : goal
        )
      }));
      setGoalContribution((current) => ({ ...current, [goalId]: "" }));
      flash("Contribution ajoutee.");
    },
    saveTaxProfile: () => {
      const annualGrossIncome = Number(taxProfileDraft.annualGrossIncome);
      const withholdingRate = Number(taxProfileDraft.withholdingRate);

      setAppState((current) => ({
        ...current,
        taxProfile: {
          ...(current.taxProfile || {}),
          annualGrossIncome:
            Number.isFinite(annualGrossIncome) && annualGrossIncome > 0
              ? annualGrossIncome
              : current.taxProfile?.annualGrossIncome || 42415.8,
          withholdingRate: Number.isFinite(withholdingRate)
            ? withholdingRate
            : current.taxProfile?.withholdingRate || 0
        }
      }));
      flash("Parametres fiscaux mis a jour.");
    },
    addTaxDeclaration: () => {
      const amount = Number(taxDeclarationDraft.amount || 0);
      if (!taxDeclarationDraft.label.trim()) {
        flash("Element fiscal incomplet.");
        return;
      }

      setAppState((current) => ({
        ...current,
        taxDeclarations: [
          {
            id: buildId("tax"),
            label: taxDeclarationDraft.label.trim(),
            amount: Number.isFinite(amount) ? amount : 0,
            note: taxDeclarationDraft.note.trim(),
            done: false
          },
          ...(current.taxDeclarations || [])
        ]
      }));
      setTaxDeclarationDraft({ label: "", amount: "", note: "" });
      flash("Element fiscal ajoute.");
    },
    toggleTaxDeclaration: (itemId) => {
      setAppState((current) => ({
        ...current,
        taxDeclarations: (current.taxDeclarations || []).map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item
        )
      }));
    }
  };

  const shared = {
    appState,
    selectedMonth,
    views,
    view,
    setView,
    status,
    actions
  };

  return (
    <div className="min-h-screen px-4 py-6 text-mist sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <ShellFrame {...shared} />
        <DashboardView
          {...shared}
          budgetRows={budgetRows}
          metrics={metrics}
          monthTransactions={monthTransactions}
          hidden={view !== "dashboard"}
        />
        <BudgetView
          {...shared}
          budgetRows={budgetRows}
          transactionDraft={transactionDraft}
          setTransactionDraft={setTransactionDraft}
          budgetDraft={budgetDraft}
          setBudgetDraft={setBudgetDraft}
          hidden={view !== "budget"}
        />
        <SavingsView
          {...shared}
          goalDraft={goalDraft}
          setGoalDraft={setGoalDraft}
          goalContribution={goalContribution}
          setGoalContribution={setGoalContribution}
          hidden={view !== "savings"}
        />
        <TaxView
          {...shared}
          taxProfileDraft={taxProfileDraft}
          setTaxProfileDraft={setTaxProfileDraft}
          taxDeclarationDraft={taxDeclarationDraft}
          setTaxDeclarationDraft={setTaxDeclarationDraft}
          hidden={view !== "tax"}
        />
      </div>
    </div>
  );
}

export default App;
