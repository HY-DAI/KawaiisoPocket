import { Transaction, Category } from '../types';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';

export function getMonthlyExpenses(transactions: Transaction[], date = new Date(), walletId?: string): number {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  
  return transactions
    .filter((txn) => {
      const txnDate = parseISO(txn.date);
      const walletMatch = !walletId || txn.walletId === walletId;
      return txn.type === 'expense' && isWithinInterval(txnDate, { start, end }) && walletMatch;
    })
    .reduce((sum, txn) => sum + txn.amount, 0);
}

export function getMonthlyIncome(transactions: Transaction[], date = new Date(), walletId?: string): number {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  
  return transactions
    .filter((txn) => {
      const txnDate = parseISO(txn.date);
      const walletMatch = !walletId || txn.walletId === walletId;
      return txn.type === 'income' && isWithinInterval(txnDate, { start, end }) && walletMatch;
    })
    .reduce((sum, txn) => sum + txn.amount, 0);
}

export function getMonthlySavings(transactions: Transaction[], date = new Date(), walletId?: string): number {
  return getMonthlyIncome(transactions, date, walletId) - getMonthlyExpenses(transactions, date, walletId);
}

export function getExpensesByCategory(
  transactions: Transaction[],
  categories: Category[],
  startDate?: Date,
  endDate?: Date,
  walletId?: string
): { category: Category; amount: number; percentage: number }[] {
  let filteredTransactions = transactions.filter((txn) => {
    const walletMatch = !walletId || txn.walletId === walletId;
    return txn.type === 'expense' && walletMatch;
  });

  if (startDate && endDate) {
    filteredTransactions = filteredTransactions.filter((txn) => {
      const txnDate = parseISO(txn.date);
      return isWithinInterval(txnDate, { start: startDate, end: endDate });
    });
  }

  const total = filteredTransactions.reduce((sum, txn) => sum + txn.amount, 0);

  const categoryTotals = categories
    .filter((cat) => cat.type === 'expense')
    .map((category) => {
      const amount = filteredTransactions
        .filter((txn) => txn.categoryId === category.id)
        .reduce((sum, txn) => sum + txn.amount, 0);

      return {
        category,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return categoryTotals;
}

export function getIncomeByCategory(
  transactions: Transaction[],
  categories: Category[],
  startDate?: Date,
  endDate?: Date,
  walletId?: string
): { category: Category; amount: number; percentage: number }[] {
  let filteredTransactions = transactions.filter((txn) => {
    const walletMatch = !walletId || txn.walletId === walletId;
    return txn.type === 'income' && walletMatch;
  });

  if (startDate && endDate) {
    filteredTransactions = filteredTransactions.filter((txn) => {
      const txnDate = parseISO(txn.date);
      return isWithinInterval(txnDate, { start: startDate, end: endDate });
    });
  }

  const total = filteredTransactions.reduce((sum, txn) => sum + txn.amount, 0);

  const categoryTotals = categories
    .filter((cat) => cat.type === 'income')
    .map((category) => {
      const amount = filteredTransactions
        .filter((txn) => txn.categoryId === category.id)
        .reduce((sum, txn) => sum + txn.amount, 0);

      return {
        category,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
      };
    })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return categoryTotals;
}

export function getExpensesByPaymentMethod(
  transactions: Transaction[],
  startDate?: Date,
  endDate?: Date,
  walletId?: string
): { method: string; amount: number }[] {
  let filteredTransactions = transactions.filter((txn) => {
    const walletMatch = !walletId || txn.walletId === walletId;
    return txn.type === 'expense' && walletMatch;
  });

  if (startDate && endDate) {
    filteredTransactions = filteredTransactions.filter((txn) => {
      const txnDate = parseISO(txn.date);
      return isWithinInterval(txnDate, { start: startDate, end: endDate });
    });
  }

  const methodTotals = filteredTransactions.reduce((acc, txn) => {
    const method = txn.paymentMethod;
    acc[method] = (acc[method] || 0) + txn.amount;
    return acc;
  }, {} as Record<string, number>);

  return Object.entries(methodTotals)
    .map(([method, amount]) => ({ method, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function exportToCSV(transactions: Transaction[], categories: Category[]): string {
  const headers = ['Date', 'Type', 'Montant', 'Catégorie', 'Moyen de paiement', 'Description', 'Notes'];
  const rows = transactions.map((txn) => {
    const category = categories.find((cat) => cat.id === txn.categoryId);
    return [
      txn.date,
      txn.type === 'expense' ? 'Dépense' : 'Revenu',
      txn.amount.toString(),
      category?.name || '',
      txn.paymentMethod,
      txn.description || '',
      txn.notes || '',
    ];
  });

  const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
  return csvContent;
}

export function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: 'Espèces',
  card: 'Carte bancaire',
  bank_transfer: 'Virement',
  check: 'Chèque',
  other: 'Autre',
};