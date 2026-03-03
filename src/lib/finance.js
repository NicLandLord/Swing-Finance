export function formatCurrency(value, fractionDigits = 0) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(value || 0);
}

export function formatPercent(value, fractionDigits = 1) {
  return `${(value || 0).toFixed(fractionDigits)}%`;
}

export function getMonthTransactions(data, month) {
  return data.transactions
    .filter((transaction) => transaction.date.startsWith(month))
    .sort((left, right) => right.date.localeCompare(left.date));
}

export function getCategoryById(data, categoryId) {
  return data.categories.find((category) => category.id === categoryId);
}

export function getAccountById(data, accountId) {
  return data.accounts.find((account) => account.id === accountId);
}

export function getBudgetRows(data, month) {
  const expenseCategories = data.categories.filter((category) => category.type === "expense");
  const monthTransactions = getMonthTransactions(data, month);

  return expenseCategories.map((category) => {
    const limit =
      data.budgetLimits.find(
        (entry) => entry.month === month && entry.categoryId === category.id
      )?.limit || 0;
    const spent = monthTransactions
      .filter(
        (transaction) =>
          transaction.type === "expense" && transaction.categoryId === category.id
      )
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    return {
      category,
      limit,
      spent,
      ratio: limit > 0 ? (spent / limit) * 100 : 0
    };
  });
}

export function getDashboardMetrics(data, month) {
  const monthTransactions = getMonthTransactions(data, month);
  const income = monthTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const expenses = monthTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const savingsCommitted = data.savingsGoals.reduce((sum, goal) => sum + goal.current, 0);
  const savingsTarget = data.savingsGoals.reduce((sum, goal) => sum + goal.target, 0);

  return {
    income,
    expenses,
    remaining: income - expenses,
    cash: data.accounts.reduce((sum, account) => sum + account.balance, 0),
    savingsCommitted,
    savingsTarget,
    savingsRatio: savingsTarget > 0 ? (savingsCommitted / savingsTarget) * 100 : 0
  };
}

export function getTaxSnapshot(data, month) {
  const monthTransactions = getMonthTransactions(data, month);
  const monthlyIncome = monthTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const withholdingRate = Number(data.taxProfile?.withholdingRate || 0);
  const annualGrossOverride = Number(data.taxProfile?.annualGrossIncome);
  const taxableIncomeRatio = Number(data.taxProfile?.taxableIncomeRatio || 78);
  const annualGrossIncome = Number.isFinite(annualGrossOverride) && annualGrossOverride > 0
    ? annualGrossOverride
    : monthlyIncome * 12;
  const taxableBaseRatio = Math.min(Math.max(taxableIncomeRatio, 0), 100) / 100;
  const estimatedTaxableIncome = annualGrossIncome * taxableBaseRatio;
  const taxBrackets = [
    { limit: 11497, rate: 0 },
    { limit: 29315, rate: 0.11 },
    { limit: 83823, rate: 0.3 },
    { limit: 180294, rate: 0.41 },
    { limit: Number.POSITIVE_INFINITY, rate: 0.45 }
  ];
  let estimatedAnnualTax = 0;
  let previousLimit = 0;

  taxBrackets.forEach((bracket) => {
    if (estimatedTaxableIncome <= previousLimit) {
      return;
    }

    const taxableSlice = Math.min(estimatedTaxableIncome, bracket.limit) - previousLimit;

    if (taxableSlice > 0) {
      estimatedAnnualTax += taxableSlice * bracket.rate;
    }

    previousLimit = bracket.limit;
  });

  const monthlyWithholding = monthlyIncome * (withholdingRate / 100);
  const annualWithholdingEstimate = estimatedTaxableIncome * (withholdingRate / 100);
  const remainingTax = Math.max(estimatedAnnualTax - annualWithholdingEstimate, 0);
  const year = month.slice(0, 4);
  const paymentMonths = ["Sept", "Oct", "Nov", "Dec"];
  const paymentCount = remainingTax > 0 && remainingTax <= 300 ? 1 : remainingTax > 300 ? 4 : 0;
  const paymentAmount = paymentCount > 0 ? remainingTax / paymentCount : 0;
  const lastFourMonths = paymentMonths.map((label, index) => ({
    label: `${label}. ${year}`,
    amount: index < paymentCount ? paymentAmount : 0
  }));
  const pendingDeclarations = (data.taxDeclarations || []).filter((item) => !item.done);
  const pendingDeclaredAmount = pendingDeclarations.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  return {
    monthlyIncome,
    annualGrossIncome,
    estimatedTaxableIncome,
    taxableIncomeRatio,
    withholdingRate,
    estimatedAnnualTax,
    monthlyWithholding,
    annualWithholdingEstimate,
    remainingTax,
    paymentCount,
    paymentAmount,
    lastFourMonths,
    pendingDeclarations,
    pendingDeclaredAmount
  };
}
