import React, { useMemo } from 'react';
import { useBudget } from '../context/BudgetContext';
import { MascotteKawaii } from '../components/MascotteKawaii';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { getMonthlyExpenses, getMonthlyIncome, getMonthlySavings, getExpensesByCategory } from '../utils/budgetUtils';
import { Link } from 'react-router';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { WalletSelector } from '../components/WalletSelector';
import { AmountWithConversion } from '../components/AmountWithConversion';

export function Dashboard() {
  const { transactions, categories, settings, activeWalletId } = useBudget();

  const monthlyExpenses = useMemo(() => getMonthlyExpenses(transactions, new Date(), activeWalletId), [transactions, activeWalletId]);
  const monthlyIncome = useMemo(() => getMonthlyIncome(transactions, new Date(), activeWalletId), [transactions, activeWalletId]);
  const monthlySavings = useMemo(() => getMonthlySavings(transactions, new Date(), activeWalletId), [transactions, activeWalletId]);
  const topCategories = useMemo(() => {
    const expenses = getExpensesByCategory(transactions, categories, undefined, undefined, activeWalletId);
    return expenses.slice(0, 3);
  }, [transactions, categories, activeWalletId]);

  const budgetPercentage = settings.monthlyBudget
    ? (monthlyExpenses / settings.monthlyBudget.amount) * 100
    : 0;

  const isOverBudget = settings.monthlyBudget && monthlyExpenses > settings.monthlyBudget.amount;
  const isNearBudget =
    settings.monthlyBudget &&
    budgetPercentage >= settings.monthlyBudget.alertThreshold &&
    !isOverBudget;

  const mascotMood = isOverBudget ? 'worried' : monthlySavings > 0 ? 'happy' : 'excited';

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .filter((txn) => txn.walletId === activeWalletId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions, activeWalletId]);

  return (
    <div className="pb-24 px-4 pt-6 max-w-md mx-auto min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* En-tête avec mascotte */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl mb-1">
              Bonjour! 👋
            </h1>
            <p className="text-sm text-muted-foreground">
              {format(new Date(), 'MMMM yyyy', { locale: fr })}
            </p>
          </div>
          <MascotteKawaii mood={mascotMood} size="lg" />
        </div>

        {/* Sélecteur de portefeuille */}
        <Card className="mb-6 border-none shadow-lg">
          <CardContent className="p-4">
            <WalletSelector />
          </CardContent>
        </Card>

        {/* Alertes budget */}
        {isOverBudget && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-[#FF9AA2]/20 to-[#FFB6D9]/20 border border-[#FF9AA2]/30"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FF9AA2] mt-0.5" />
              <div>
                <p className="font-semibold text-[#FF9AA2]">Budget dépassé!</p>
                <p className="text-sm text-muted-foreground">
                  Vous avez dépensé {monthlyExpenses.toFixed(2)}{settings.currency} sur {settings.monthlyBudget?.amount}{settings.currency}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {isNearBudget && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-[#FFD4B2]/20 to-[#FFF9CC]/20 border border-[#FFD4B2]/30"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#FFD4B2] mt-0.5" />
              <div>
                <p className="font-semibold text-[#FFD4B2]">Attention au budget</p>
                <p className="text-sm text-muted-foreground">
                  Vous avez utilisé {budgetPercentage.toFixed(0)}% de votre budget mensuel
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Cartes de résumé */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card className="border-none shadow-lg bg-gradient-to-br from-[#FFB6D9]/10 to-[#FFB6D9]/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-[#FFB6D9]/20">
                    <TrendingDown className="w-4 h-4 text-[#FFB6D9]" />
                  </div>
                  <span className="text-xs text-muted-foreground">Dépenses</span>
                </div>
                <p className="text-2xl">
                  {monthlyExpenses.toFixed(0)}{settings.currency}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card className="border-none shadow-lg bg-gradient-to-br from-[#B8E8D4]/10 to-[#B8E8D4]/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-[#B8E8D4]/20">
                    <TrendingUp className="w-4 h-4 text-[#B8E8D4]" />
                  </div>
                  <span className="text-xs text-muted-foreground">Revenus</span>
                </div>
                <p className="text-2xl">
                  {monthlyIncome.toFixed(0)}{settings.currency}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card className="border-none shadow-lg bg-gradient-to-br from-[#D4ADFC]/10 to-[#D4ADFC]/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-[#D4ADFC]/20">
                    <PiggyBank className="w-4 h-4 text-[#D4ADFC]" />
                  </div>
                  <span className="text-xs text-muted-foreground">Épargne</span>
                </div>
                <p className={`text-2xl ${monthlySavings < 0 ? 'text-[#FF9AA2]' : ''}`}>
                  {monthlySavings.toFixed(0)}{settings.currency}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {settings.monthlyBudget && (
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Card className="border-none shadow-lg bg-gradient-to-br from-[#B4D4FF]/10 to-[#B4D4FF]/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-2 rounded-xl bg-[#B4D4FF]/20">
                      <Wallet className="w-4 h-4 text-[#B4D4FF]" />
                    </div>
                    <span className="text-xs text-muted-foreground">Restant</span>
                  </div>
                  <p className="text-2xl">
                    {(settings.monthlyBudget.amount - monthlyExpenses).toFixed(0)}{settings.currency}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Progression du budget */}
        {settings.monthlyBudget && (
          <Card className="mb-6 border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Budget mensuel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {monthlyExpenses.toFixed(0)}{settings.currency} / {settings.monthlyBudget.amount}{settings.currency}
                  </span>
                  <span className={budgetPercentage > 100 ? 'text-[#FF9AA2]' : ''}>
                    {budgetPercentage.toFixed(0)}%
                  </span>
                </div>
                <Progress
                  value={Math.min(budgetPercentage, 100)}
                  className="h-3"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top catégories */}
        {topCategories.length > 0 && (
          <Card className="mb-6 border-none shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Top catégories</CardTitle>
                <Link to="/statistics" className="text-sm text-[#FFB6D9] hover:underline">
                  Voir tout
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {topCategories.map((item) => (
                <div key={item.category.id} className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
                    style={{ backgroundColor: `${item.category.color}20` }}
                  >
                    {item.category.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <p className="font-medium truncate">{item.category.name}</p>
                      <p className="text-sm ml-2">{item.amount.toFixed(0)}{settings.currency}</p>
                    </div>
                    <Progress
                      value={item.percentage}
                      className="h-2"
                      style={{
                        // @ts-ignore
                        '--progress-background': item.category.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Transactions récentes */}
        {recentTransactions.length > 0 && (
          <Card className="mb-6 border-none shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Transactions récentes</CardTitle>
                <Link to="/transactions" className="text-sm text-[#FFB6D9] hover:underline">
                  Voir tout
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentTransactions.map((transaction) => {
                const category = categories.find((cat) => cat.id === transaction.categoryId);
                if (!category) return null;

                return (
                  <div key={transaction.id} className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{ backgroundColor: `${category.color}20` }}
                    >
                      {category.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{category.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(transaction.date), 'd MMM', { locale: fr })}
                      </p>
                    </div>
                    <p
                      className={`font-semibold ${
                        transaction.type === 'income' ? 'text-[#B8E8D4]' : 'text-[#FFB6D9]'
                      }`}
                    >
                      {transaction.type === 'income' ? '+' : '-'}
                      {transaction.amount.toFixed(0)}{settings.currency}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Message si pas de transactions */}
        {transactions.filter((txn) => txn.walletId === activeWalletId).length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <MascotteKawaii mood="excited" size="lg" />
            <p className="mt-4 text-muted-foreground">
              Commencez à ajouter vos transactions!
            </p>
            <Link
              to="/transactions"
              className="mt-4 inline-block px-6 py-3 rounded-full bg-gradient-to-r from-[#FFB6D9] to-[#D4ADFC] text-white shadow-lg"
            >
              Ajouter une transaction
            </Link>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}