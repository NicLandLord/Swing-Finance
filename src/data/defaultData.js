const currentMonth = new Date().toISOString().slice(0, 7);

export const defaultData = {
  selectedMonth: currentMonth,
  accounts: [
    { id: "acc-main", name: "Compte courant", balance: 2840, tone: "cyan" },
    { id: "acc-buffer", name: "Reserve liquide", balance: 1650, tone: "gold" }
  ],
  categories: [
    { id: "cat-salary", name: "Salaire", type: "income" },
    { id: "cat-freelance", name: "Extra", type: "income" },
    { id: "cat-housing", name: "Logement", type: "expense" },
    { id: "cat-food", name: "Courses", type: "expense" },
    { id: "cat-transport", name: "Transport", type: "expense" },
    { id: "cat-leisure", name: "Loisirs", type: "expense" },
    { id: "cat-health", name: "Sante", type: "expense" }
  ],
  budgetLimits: [
    { id: "budget-housing", month: currentMonth, categoryId: "cat-housing", limit: 950 },
    { id: "budget-food", month: currentMonth, categoryId: "cat-food", limit: 420 },
    { id: "budget-transport", month: currentMonth, categoryId: "cat-transport", limit: 180 },
    { id: "budget-leisure", month: currentMonth, categoryId: "cat-leisure", limit: 260 },
    { id: "budget-health", month: currentMonth, categoryId: "cat-health", limit: 120 }
  ],
  transactions: [
    { id: "tx-1", date: `${currentMonth}-01`, type: "income", categoryId: "cat-salary", accountId: "acc-main", amount: 3250, note: "Salaire" },
    { id: "tx-2", date: `${currentMonth}-03`, type: "expense", categoryId: "cat-housing", accountId: "acc-main", amount: 910, note: "Loyer" },
    { id: "tx-3", date: `${currentMonth}-06`, type: "expense", categoryId: "cat-food", accountId: "acc-main", amount: 138, note: "Courses" },
    { id: "tx-4", date: `${currentMonth}-09`, type: "expense", categoryId: "cat-transport", accountId: "acc-main", amount: 48, note: "Carburant" },
    { id: "tx-5", date: `${currentMonth}-12`, type: "expense", categoryId: "cat-leisure", accountId: "acc-main", amount: 72, note: "Sortie" },
    { id: "tx-6", date: `${currentMonth}-14`, type: "income", categoryId: "cat-freelance", accountId: "acc-main", amount: 380, note: "Mission annexe" }
  ],
  savingsGoals: [
    { id: "goal-emergency", name: "Matelas securite", target: 6000, current: 2850, targetDate: "" },
    { id: "goal-travel", name: "Vacances", target: 1800, current: 620, targetDate: "" }
  ],
  taxProfile: {
    annualGrossIncome: 42415.8,
    taxableIncomeRatio: 78,
    withholdingRate: 7.5
  },
  taxDeclarations: [
    {
      id: "tax-1",
      label: "Pense-bete declaration",
      amount: 0,
      note: "Ajoute ici les revenus annexes, dons ou frais a verifier.",
      done: false
    }
  ]
};
