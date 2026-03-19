import React, { useState, useMemo } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Transaction, PaymentMethod } from '../types';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Textarea } from '../components/ui/textarea';
import { Plus, Search, Trash2, Calendar, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PAYMENT_METHOD_LABELS } from '../utils/budgetUtils';
import { toast } from 'sonner';
import { WalletSelector } from '../components/WalletSelector';

export function Transactions() {
  const { transactions, categories, settings, addTransaction, deleteTransaction, activeWalletId } = useBudget();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income'>('all');
  const [filterPayment, setFilterPayment] = useState<string>('all');

  // Formulaire d'ajout
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense' as 'expense' | 'income',
    categoryId: '',
    paymentMethod: 'card' as PaymentMethod,
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    notes: '',
  });

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((txn) => {
        // Filtre par portefeuille actif
        if (txn.walletId !== activeWalletId) return false;

        // Filtre par type
        if (filterType !== 'all' && txn.type !== filterType) return false;

        // Filtre par catégorie
        if (filterCategory !== 'all' && txn.categoryId !== filterCategory) return false;

        // Filtre par moyen de paiement
        if (filterPayment !== 'all' && txn.paymentMethod !== filterPayment) return false;

        // Recherche
        if (searchQuery) {
          const category = categories.find((cat) => cat.id === txn.categoryId);
          const searchLower = searchQuery.toLowerCase();
          return (
            category?.name.toLowerCase().includes(searchLower) ||
            txn.description?.toLowerCase().includes(searchLower) ||
            txn.notes?.toLowerCase().includes(searchLower) ||
            txn.amount.toString().includes(searchLower)
          );
        }

        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, categories, searchQuery, filterCategory, filterType, filterPayment, activeWalletId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || !formData.categoryId) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    addTransaction({
      amount: parseFloat(formData.amount),
      type: formData.type,
      categoryId: formData.categoryId,
      paymentMethod: formData.paymentMethod,
      date: formData.date,
      description: formData.description,
      notes: formData.notes,
      walletId: activeWalletId,
    });

    toast.success('Transaction ajoutée avec succès! ✨');
    setIsAddDialogOpen(false);
    setFormData({
      amount: '',
      type: 'expense',
      categoryId: '',
      paymentMethod: 'card',
      date: format(new Date(), 'yyyy-MM-dd'),
      description: '',
      notes: '',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette transaction?')) {
      deleteTransaction(id);
      toast.success('Transaction supprimée');
    }
  };

  const availableCategories = categories.filter((cat) => cat.type === formData.type);

  return (
    <div className="pb-24 px-4 pt-6 max-w-md mx-auto min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl">Transactions</h1>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="rounded-full bg-gradient-to-r from-[#FFB6D9] to-[#D4ADFC] hover:opacity-90 shadow-lg"
                size="icon"
              >
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-3xl">
              <DialogHeader>
                <DialogTitle>Nouvelle transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={formData.type === 'expense' ? 'default' : 'outline'}
                    className={`flex-1 rounded-full ${
                      formData.type === 'expense'
                        ? 'bg-gradient-to-r from-[#FFB6D9] to-[#FF9AA2]'
                        : ''
                    }`}
                    onClick={() => setFormData({ ...formData, type: 'expense', categoryId: '' })}
                  >
                    Dépense
                  </Button>
                  <Button
                    type="button"
                    variant={formData.type === 'income' ? 'default' : 'outline'}
                    className={`flex-1 rounded-full ${
                      formData.type === 'income'
                        ? 'bg-gradient-to-r from-[#B8E8D4] to-[#B4D4FF]'
                        : ''
                    }`}
                    onClick={() => setFormData({ ...formData, type: 'income', categoryId: '' })}
                  >
                    Revenu
                  </Button>
                </div>

                <div>
                  <Label htmlFor="amount">Montant ({settings.currency})</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="rounded-2xl"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="category">Catégorie</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                  >
                    <SelectTrigger className="rounded-2xl">
                      <SelectValue placeholder="Choisir une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          <span className="flex items-center gap-2">
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="paymentMethod">Moyen de paiement</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(value: PaymentMethod) =>
                      setFormData({ ...formData, paymentMethod: value })
                    }
                  >
                    <SelectTrigger className="rounded-2xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PAYMENT_METHOD_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="rounded-2xl"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description (optionnel)</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="rounded-2xl"
                    placeholder="Ex: Courses chez Carrefour"
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes (optionnel)</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="rounded-2xl"
                    placeholder="Ajouter des notes..."
                    rows={3}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-full bg-gradient-to-r from-[#FFB6D9] to-[#D4ADFC] hover:opacity-90"
                >
                  Ajouter
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Recherche et filtres */}
        <div className="space-y-3 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 rounded-full border-[#FFB6D9]/20"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
              <SelectTrigger className="w-auto rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="expense">Dépenses</SelectItem>
                <SelectItem value="income">Revenus</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-auto rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes catégories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterPayment} onValueChange={setFilterPayment}>
              <SelectTrigger className="w-auto rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous moyens</SelectItem>
                {Object.entries(PAYMENT_METHOD_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Liste des transactions */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTransactions.map((transaction) => {
              const category = categories.find((cat) => cat.id === transaction.categoryId);
              if (!category) return null;

              return (
                <motion.div
                  key={transaction.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <Card className="border-none shadow-md">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                          style={{ backgroundColor: `${category.color}20` }}
                        >
                          {category.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold truncate">{category.name}</p>
                              {transaction.description && (
                                <p className="text-sm text-muted-foreground truncate">
                                  {transaction.description}
                                </p>
                              )}
                            </div>
                            <p
                              className={`font-semibold flex-shrink-0 ${
                                transaction.type === 'income' ? 'text-[#B8E8D4]' : 'text-[#FFB6D9]'
                              }`}
                            >
                              {transaction.type === 'income' ? '+' : '-'}
                              {transaction.amount.toFixed(2)}{settings.currency}
                            </p>
                          </div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(transaction.date), 'd MMM yyyy', { locale: fr })}
                              </span>
                              <span>{PAYMENT_METHOD_LABELS[transaction.paymentMethod]}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-[#FF9AA2] hover:text-[#FF9AA2] hover:bg-[#FF9AA2]/10"
                              onClick={() => handleDelete(transaction.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                          {transaction.notes && (
                            <p className="text-xs text-muted-foreground mt-2 italic">
                              {transaction.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredTransactions.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <p className="text-muted-foreground">Aucune transaction trouvée</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}