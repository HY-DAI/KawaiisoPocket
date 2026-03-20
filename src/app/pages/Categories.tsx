import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Category, TransactionType } from '../types';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

const PRESET_COLORS = [
  '#FFB6D9', '#B4D4FF', '#D4ADFC', '#B8E8D4', '#FFD4B2',
  '#FFF9CC', '#E8D4F8', '#FFE8F0', '#B6E8FF', '#D4FFB6',
];

const PRESET_ICONS = [
  '🍜', '🚗', '🎮', '💊', '🏠', '🛍️', '💰', '💼', '✨', '📚',
  '🎬', '🎵', '⚽', '✈️', '🍕', '☕', '🎨', '🏋️', '🐕', '🌸',
];

export function Categories() {
  const { categories, addCategory, updateCategory, deleteCategory, transactions } = useBudget();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    color: PRESET_COLORS[0],
    icon: PRESET_ICONS[0],
    type: 'expense' as TransactionType,
  });

  const expenseCategories = categories.filter((cat) => cat.type === 'expense');
  const incomeCategories = categories.filter((cat) => cat.type === 'income');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error('Le nom est obligatoire');
      return;
    }

    if (editingCategory) {
      updateCategory(editingCategory.id, formData);
      toast.success('Catégorie mise à jour! ✨');
      setEditingCategory(null);
    } else {
      addCategory(formData);
      toast.success('Catégorie créée! ✨');
    }

    setIsAddDialogOpen(false);
    setFormData({
      name: '',
      color: PRESET_COLORS[0],
      icon: PRESET_ICONS[0],
      type: 'expense',
    });
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      color: category.color,
      icon: category.icon,
      type: category.type,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    const hasTransactions = transactions.some((txn) => txn.categoryId === id);

    if (hasTransactions) {
      toast.error('Impossible de supprimer une catégorie avec des transactions');
      return;
    }

    if (confirm('Êtes-vous sûr de vouloir supprimer cette catégorie?')) {
      deleteCategory(id);
      toast.success('Catégorie supprimée');
    }
  };

  const handleDialogClose = () => {
    setIsAddDialogOpen(false);
    setEditingCategory(null);
    setFormData({
      name: '',
      color: PRESET_COLORS[0],
      icon: PRESET_ICONS[0],
      type: 'expense',
    });
  };

  const renderCategoryList = (categoryList: Category[]) => (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {categoryList.map((category) => {
          const transactionCount = transactions.filter(
            (txn) => txn.categoryId === category.id
          ).length;

          return (
            <motion.div
              key={category.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.02 }}
            >
              <Card className="border-none shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                      style={{ backgroundColor: `${category.color}20` }}
                    >
                      {category.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{category.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {transactionCount} transaction{transactionCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-[#B4D4FF] hover:text-[#B4D4FF] hover:bg-[#B4D4FF]/10"
                        onClick={() => handleEdit(category)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-[#FF9AA2] hover:text-[#FF9AA2] hover:bg-[#FF9AA2]/10"
                        onClick={() => handleDelete(category.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {categoryList.length === 0 && (
        <p className="text-center text-muted-foreground py-8">
          Aucune catégorie
        </p>
      )}
    </div>
  );

  return (
    <div className="pb-24 px-4 pt-6 max-w-md mx-auto min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl">Catégories</h1>
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => !open && handleDialogClose()}>
            <DialogTrigger asChild>
              <Button
                className="rounded-full bg-gradient-to-r from-[#FFB6D9] to-[#D4ADFC] hover:opacity-90 shadow-lg"
                size="icon"
                onClick={() => setIsAddDialogOpen(true)}
              >
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-3xl">
              <DialogHeader>
                <DialogTitle>
                  {editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
                </DialogTitle>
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
                    onClick={() => setFormData({ ...formData, type: 'expense' })}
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
                    onClick={() => setFormData({ ...formData, type: 'income' })}
                  >
                    Revenu
                  </Button>
                </div>

                <div>
                  <Label htmlFor="name">Nom</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="rounded-2xl"
                    placeholder="Ex: Restaurant"
                    required
                  />
                </div>

                <div>
                  <Label>Icône</Label>
                  <div className="grid grid-cols-10 gap-2 mt-2">
                    {PRESET_ICONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        className={`text-2xl p-2 rounded-xl hover:bg-accent transition-colors ${
                          formData.icon === icon ? 'bg-accent ring-2 ring-primary' : ''
                        }`}
                        onClick={() => setFormData({ ...formData, icon })}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Couleur</Label>
                  <div className="grid grid-cols-5 gap-2 mt-2">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`h-10 rounded-xl transition-transform hover:scale-110 ${
                          formData.color === color ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setFormData({ ...formData, color })}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 rounded-full"
                    onClick={handleDialogClose}
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 rounded-full bg-gradient-to-r from-[#FFB6D9] to-[#D4ADFC] hover:opacity-90"
                  >
                    {editingCategory ? 'Modifier' : 'Créer'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="expense" className="w-full">
          <TabsList className="grid w-full grid-cols-2 rounded-full mb-6">
            <TabsTrigger value="expense" className="rounded-full">
              Dépenses ({expenseCategories.length})
            </TabsTrigger>
            <TabsTrigger value="income" className="rounded-full">
              Revenus ({incomeCategories.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="expense">
            {renderCategoryList(expenseCategories)}
          </TabsContent>

          <TabsContent value="income">
            {renderCategoryList(incomeCategories)}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
