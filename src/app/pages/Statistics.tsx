import React, { useState, useMemo } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getExpensesByCategory, getIncomeByCategory, getExpensesByPaymentMethod, getMonthlyExpenses, getMonthlyIncome, getMonthlySavings } from '../utils/budgetUtils';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { TrendingDown, TrendingUp, PiggyBank, Calendar,AlignEndHorizontal } from 'lucide-react';
import { WalletSelector } from '../components/WalletSelector';
import { ChartCard } from '../components/ChartCard';

type PeriodType = 'current' | 'last3' | 'last6' | 'last12';

export function Statistics() {
  const { transactions, categories, settings, activeWalletId } = useBudget();
  const [period, setPeriod] = useState<PeriodType>('current');
  const [statType, setStatType] = useState<'expenses' | 'income'>('expenses');
  const [chartType, setChartType] = useState<"pie" | "bar">("pie");


  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    switch (period) {
      case 'current':
        return { startDate: startOfMonth(now), endDate: endOfMonth(now) };
      case 'last3':
        return { startDate: startOfMonth(subMonths(now, 2)), endDate: endOfMonth(now) };
      case 'last6':
        return { startDate: startOfMonth(subMonths(now, 5)), endDate: endOfMonth(now) };
      case 'last12':
        return { startDate: startOfMonth(subMonths(now, 11)), endDate: endOfMonth(now) };
      default:
        return { startDate: startOfMonth(now), endDate: endOfMonth(now) };
    }
  }, [period]);

  const expensesByCategory = useMemo(
    () => getExpensesByCategory(transactions, categories, startDate, endDate, activeWalletId),
    [transactions, categories, startDate, endDate, activeWalletId]
  );

  const incomeByCategory = useMemo(
    () => getIncomeByCategory(transactions, categories, startDate, endDate, activeWalletId),
    [transactions, categories, startDate, endDate, activeWalletId]
  );

  const expensesByPayment = useMemo(
    () => getExpensesByPaymentMethod(transactions, startDate, endDate, activeWalletId),
    [transactions, startDate, endDate, activeWalletId]
  );

  const periodExpenses = useMemo(() => {
    return transactions
      .filter((txn) => {
        const date = new Date(txn.date);
        const walletMatch = txn.walletId === activeWalletId;
        return txn.type === 'expense' && date >= startDate && date <= endDate && walletMatch;
      })
      .reduce((sum, txn) => sum + txn.amount, 0);
  }, [transactions, startDate, endDate, activeWalletId]);

  const periodIncome = useMemo(() => {
    return transactions
      .filter((txn) => {
        const date = new Date(txn.date);
        const walletMatch = txn.walletId === activeWalletId;
        return txn.type === 'income' && date >= startDate && date <= endDate && walletMatch;
      })
      .reduce((sum, txn) => sum + txn.amount, 0);
  }, [transactions, startDate, endDate, activeWalletId]);

  const periodSavings = periodIncome - periodExpenses;

  const expenseCategoryChartData = expensesByCategory.map((item) => ({
    name: item.category.name,
    value: item.amount,
    color: item.category.color,
  }));

  const incomeCategoryChartData = incomeByCategory.map((item) => ({
    name: item.category.name,
    value: item.amount,
    color: item.category.color,
  }));

  const paymentChartData = expensesByPayment.map((item) => ({
    name: item.method === 'cash' ? 'Espèces' :
      item.method === 'card' ? 'Carte' :
        item.method === 'bank_transfer' ? 'Virement' :
          item.method === 'check' ? 'Chèque' : 'Autre',
    value: item.amount,
  }));

  const PAYMENT_COLORS = ['#FFB6D9', '#B4D4FF', '#D4ADFC', '#B8E8D4', '#FFD4B2'];

  return (
    <div className="pb-24 px-4 pt-6 max-w-md mx-auto min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl">Statistiques</h1>
        </div>

        {/* Sélecteur de portefeuille */}
        <Card className="mb-6 border-none shadow-lg">
          <CardContent className="p-4">
            <WalletSelector />
          </CardContent>
        </Card>

        {/* Sélecteur de période */}
        <Card className="mb-6 border-none shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[#FFB6D9]" />
              <Select value={period} onValueChange={(value: PeriodType) => setPeriod(value)}>
                <SelectTrigger className="flex-1 rounded-2xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current">Ce mois</SelectItem>
                  <SelectItem value="last3">3 derniers mois</SelectItem>
                  <SelectItem value="last6">6 derniers mois</SelectItem>
                  <SelectItem value="last12">12 derniers mois</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Résumé de la période */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <motion.div
            whileHover={{ scale: 1.05 }}
            onClick={() => setStatType('expenses')}
            className="cursor-pointer"
          >
            <Card className={`border-none shadow-md bg-gradient-to-br from-[#FFB6D9]/10 to-[#FFB6D9]/5 ${statType === 'expenses' ? 'ring-2 ring-[#FFB6D9]' : ''
              }`}>
              <CardContent className="p-3 text-center">
                <TrendingDown className="w-5 h-5 text-[#FFB6D9] mx-auto mb-1" />
                <p className="text-xs text-muted-foreground mb-1">Dépenses</p>
                <p className="font-semibold">{periodExpenses.toFixed(0)}{settings.currency}</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            onClick={() => setStatType('income')}
            className="cursor-pointer"
          >
            <Card className={`border-none shadow-md bg-gradient-to-br from-[#B8E8D4]/10 to-[#B8E8D4]/5 ${statType === 'income' ? 'ring-2 ring-[#B8E8D4]' : ''
              }`}>
              <CardContent className="p-3 text-center">
                <TrendingUp className="w-5 h-5 text-[#B8E8D4] mx-auto mb-1" />
                <p className="text-xs text-muted-foreground mb-1">Revenus</p>
                <p className="font-semibold">{periodIncome.toFixed(0)}{settings.currency}</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }}>
            <Card className="border-none shadow-md bg-gradient-to-br from-[#D4ADFC]/10 to-[#D4ADFC]/5">
              <CardContent className="p-3 text-center">
                <PiggyBank className="w-5 h-5 text-[#D4ADFC] mx-auto mb-1" />
                <p className="text-xs text-muted-foreground mb-1">Épargne</p>
                <p className={`font-semibold ${periodSavings < 0 ? 'text-[#FF9AA2]' : ''}`}>
                  {periodSavings.toFixed(0)}{settings.currency}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>


        {/* Sélecteur de graphe */}
        <Card className="mb-6 border-none shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlignEndHorizontal className="w-5 h-5 text-[#FFB6D9]" />
              <Select value={chartType} onValueChange={(value: String) => setChartType(value)}>
                <SelectTrigger className="flex-1 rounded-2xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pie">Camembert</SelectItem>
                  <SelectItem value="bar">Barres</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>


        {/* Graphique par catégorie - Dépenses */}
        {statType === 'expenses' && expenseCategoryChartData.length > 0 && (
          <Card className="mb-6 border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Dépenses par catégorie</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expenseCategoryChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expenseCategoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `${value.toFixed(2)}${settings.currency}`}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Liste détaillée */}
              <div className="space-y-2 mt-4">
                {expensesByCategory.map((item) => (
                  <div key={item.category.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.category.color }}
                      />
                      <span className="text-sm">{item.category.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {item.amount.toFixed(2)}{settings.currency}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Graphique par moyen de paiement */}
        {statType === "expenses" && paymentChartData.length > 0 && (
          <ChartCard
            title="Dépenses par catégorie"
            type={chartType}   // ← user-selected
            data={paymentChartData}
            currency={settings.currency}
            colors={paymentChartData.map((c) => PAYMENT_COLORS[c.value % PAYMENT_COLORS.length])}
            renderDetails={() => (
              paymentChartData.map((item) => (
                <div className="flex items-center justify-between">
                </div>
              ))
            )}
          />
        )}

        {/* Graphique par catégorie - Revenus */}
        {statType === 'income' && incomeCategoryChartData.length > 0 && (
          <Card className="mb-6 border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Revenus par catégorie</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={incomeCategoryChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {incomeCategoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `${value.toFixed(2)}${settings.currency}`}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Liste détaillée */}
              <div className="space-y-2 mt-4">
                {incomeByCategory.map((item) => (
                  <div key={item.category.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.category.color }}
                      />
                      <span className="text-sm">{item.category.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {item.amount.toFixed(2)}{settings.currency}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}


        {/* Graphique par moyen de paiement */}
        {statType === 'income' && incomeCategoryChartData.length > 0 && (
          <Card className="mb-6 border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Revenus par catégorie</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={paymentChartData}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => `${value.toFixed(2)}${settings.currency}`}
                  />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                    {paymentChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              {/* Liste détaillée */}
              <div className="space-y-2 mt-4">
                {expensesByPayment.map((item, index) => (
                  <div key={item.method} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: PAYMENT_COLORS[index % PAYMENT_COLORS.length] }}
                      />
                      <span className="text-sm">
                        {item.method === 'cash' ? 'Espèces' :
                          item.method === 'card' ? 'Carte bancaire' :
                            item.method === 'bank_transfer' ? 'Virement' :
                              item.method === 'check' ? 'Chèque' : 'Autre'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold">
                      {item.amount.toFixed(2)}{settings.currency}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Message si pas de données */}
        {((statType === 'expenses' && expenseCategoryChartData.length === 0) ||
          (statType === 'income' && incomeCategoryChartData.length === 0)) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <p className="text-muted-foreground">
                Aucune donnée pour cette période
              </p>
            </motion.div>
          )}
      </motion.div>
    </div>
  );
}