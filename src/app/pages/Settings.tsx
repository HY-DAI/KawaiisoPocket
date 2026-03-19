import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Separator } from '../components/ui/separator';
import { Download, Trash2, Wallet, AlertCircle, Save } from 'lucide-react';
import { motion } from 'motion/react';
import { MascotteKawaii } from '../components/MascotteKawaii';
import { exportToCSV, downloadCSV } from '../utils/budgetUtils';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function Settings() {
  const { transactions, categories, settings, updateSettings } = useBudget();
  const [budgetEnabled, setBudgetEnabled] = useState(!!settings.monthlyBudget);
  const [budgetAmount, setBudgetAmount] = useState(settings.monthlyBudget?.amount.toString() || '');
  const [budgetThreshold, setBudgetThreshold] = useState(
    settings.monthlyBudget?.alertThreshold.toString() || '90'
  );

  const handleSaveBudget = () => {
    if (budgetEnabled) {
      const amount = parseFloat(budgetAmount);
      const threshold = parseFloat(budgetThreshold);

      if (isNaN(amount) || amount <= 0) {
        toast.error('Montant invalide');
        return;
      }

      if (isNaN(threshold) || threshold < 0 || threshold > 100) {
        toast.error('Seuil invalide (0-100%)');
        return;
      }

      updateSettings({
        monthlyBudget: {
          amount,
          alertThreshold: threshold,
        },
      });
      toast.success('Budget enregistré! 💰');
    } else {
      updateSettings({ monthlyBudget: undefined });
      toast.success('Budget désactivé');
    }
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.error('Aucune transaction à exporter');
      return;
    }

    const csv = exportToCSV(transactions, categories);
    const filename = `budget-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    downloadCSV(csv, filename);
    toast.success('Export réussi! 📊');
  };

  const handleClearData = () => {
    if (
      confirm(
        'Êtes-vous sûr de vouloir supprimer TOUTES vos données? Cette action est irréversible!'
      )
    ) {
      if (confirm('Vraiment sûr? Toutes vos transactions et catégories seront perdues!')) {
        localStorage.removeItem('budget_transactions');
        localStorage.removeItem('budget_categories');
        localStorage.removeItem('budget_settings');
        window.location.reload();
      }
    }
  };

  return (
    <div className="pb-24 px-4 pt-6 max-w-md mx-auto min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl">Paramètres</h1>
          <MascotteKawaii mood="happy" size="md" />
        </div>

        {/* Budget mensuel */}
        <Card className="mb-6 border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Wallet className="w-5 h-5 text-[#FFB6D9]" />
              Budget mensuel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="budget-enabled">Activer le budget mensuel</Label>
              <Switch
                id="budget-enabled"
                checked={budgetEnabled}
                onCheckedChange={setBudgetEnabled}
              />
            </div>

            {budgetEnabled && (
              <>
                <Separator />
                <div>
                  <Label htmlFor="budget-amount">
                    Montant du budget ({settings.currency})
                  </Label>
                  <Input
                    id="budget-amount"
                    type="number"
                    step="0.01"
                    value={budgetAmount}
                    onChange={(e) => setBudgetAmount(e.target.value)}
                    className="rounded-2xl mt-2"
                    placeholder="Ex: 1500"
                  />
                </div>

                <div>
                  <Label htmlFor="budget-threshold">
                    Seuil d'alerte (%)
                  </Label>
                  <Input
                    id="budget-threshold"
                    type="number"
                    min="0"
                    max="100"
                    value={budgetThreshold}
                    onChange={(e) => setBudgetThreshold(e.target.value)}
                    className="rounded-2xl mt-2"
                    placeholder="Ex: 90"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Vous serez alerté quand vous atteignez ce pourcentage
                  </p>
                </div>

                <Button
                  onClick={handleSaveBudget}
                  className="w-full rounded-full bg-gradient-to-r from-[#FFB6D9] to-[#D4ADFC] hover:opacity-90"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Enregistrer le budget
                </Button>
              </>
            )}

            {!budgetEnabled && (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">
                  Le budget mensuel est désactivé
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Export de données */}
        <Card className="mb-6 border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Download className="w-5 h-5 text-[#B4D4FF]" />
              Export de données
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Exportez toutes vos transactions au format CSV
            </p>
            <Button
              onClick={handleExportCSV}
              variant="outline"
              className="w-full rounded-full border-[#B4D4FF] text-[#B4D4FF] hover:bg-[#B4D4FF]/10"
            >
              <Download className="w-4 h-4 mr-2" />
              Télécharger CSV
            </Button>
          </CardContent>
        </Card>

        {/* Statistiques */}
        <Card className="mb-6 border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-base">Statistiques globales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total transactions</span>
              <span className="font-semibold">{transactions.length}</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Catégories</span>
              <span className="font-semibold">{categories.length}</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Devise</span>
              <span className="font-semibold">{settings.currency}</span>
            </div>
          </CardContent>
        </Card>

        {/* Zone dangereuse */}
        <Card className="mb-6 border-none shadow-lg bg-gradient-to-br from-[#FF9AA2]/5 to-[#FF9AA2]/10">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-[#FF9AA2]">
              <AlertCircle className="w-5 h-5" />
              Zone dangereuse
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Supprimer toutes les données de l'application. Cette action est irréversible!
            </p>
            <Button
              onClick={handleClearData}
              variant="outline"
              className="w-full rounded-full border-[#FF9AA2] text-[#FF9AA2] hover:bg-[#FF9AA2] hover:text-white"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Supprimer toutes les données
            </Button>
          </CardContent>
        </Card>

        {/* Informations */}
        <div className="text-center text-sm text-muted-foreground space-y-1">
          <p>✨ Budget Kawaii App ✨</p>
          <p>Version 1.0.0</p>
          <p>Fait avec 💖 et beaucoup de couleurs pastel</p>
        </div>
      </motion.div>
    </div>
  );
}
