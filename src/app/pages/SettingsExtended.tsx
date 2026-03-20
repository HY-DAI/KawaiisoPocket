import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Separator } from '../components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Download, Trash2, Wallet, AlertCircle, Save, Plus, Wallet2, DollarSign, Edit, X } from 'lucide-react';
import { motion } from 'motion/react';
import { MascotteKawaii } from '../components/MascotteKawaii';
import { exportToCSV, downloadCSV } from '../utils/budgetUtils';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { CurrencyRate, Wallet as WalletType } from '../types';

export function SettingsExtended() {
  const { transactions, categories, settings, updateSettings, wallets, addWallet, updateWallet, deleteWallet } = useBudget();
  const [budgetEnabled, setBudgetEnabled] = useState(!!settings.monthlyBudget);
  const [budgetAmount, setBudgetAmount] = useState(settings.monthlyBudget?.amount.toString() || '');
  const [budgetThreshold, setBudgetThreshold] = useState(
    settings.monthlyBudget?.alertThreshold.toString() || '90'
  );

  // États pour les devises
  const [isAddCurrencyOpen, setIsAddCurrencyOpen] = useState(false);
  const [currencyForm, setCurrencyForm] = useState({
    code: '',
    name: '',
    symbol: '',
    rate: '',
  });

  // États pour les portefeuilles
  const [isAddWalletOpen, setIsAddWalletOpen] = useState(false);
  const [isEditWalletOpen, setIsEditWalletOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<WalletType | null>(null);
  const [walletForm, setWalletForm] = useState({
    name: '',
    color: '#FFB6D9',
    icon: '💰',
    description: '',
  });
  
const PRESET_ICONS = [
  '🍜', '🚗', '🎮', '💊', '🏠', '🛍️', '💰', '💼', '✨', '📚',
  '🎬', '🎵', '⚽', '✈️', '🍕', '☕', '🎨', '🏋️', '🐕', '🌸',
];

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
        localStorage.removeItem('budget_wallets');
        localStorage.removeItem('budget_active_wallet');
        window.location.reload();
      }
    }
  };

  const handleAddCurrency = () => {
    if (!currencyForm.code || !currencyForm.name || !currencyForm.symbol || !currencyForm.rate) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    const rate = parseFloat(currencyForm.rate);
    if (isNaN(rate) || rate <= 0) {
      toast.error('Taux invalide');
      return;
    }

    const newCurrency: CurrencyRate = {
      code: currencyForm.code.toUpperCase(),
      name: currencyForm.name,
      symbol: currencyForm.symbol,
      rate,
    };

    updateSettings({
      currencyRates: [...settings.currencyRates, newCurrency],
    });

    toast.success(`Devise ${newCurrency.code} ajoutée!`);
    setIsAddCurrencyOpen(false);
    setCurrencyForm({ code: '', name: '', symbol: '', rate: '' });
  };

  const handleDeleteCurrency = (code: string) => {
    updateSettings({
      currencyRates: settings.currencyRates.filter((c) => c.code !== code),
    });
    toast.success('Devise supprimée');
  };

  const handleUpdateCurrencyRate = (code: string, newRate: number) => {
    updateSettings({
      currencyRates: settings.currencyRates.map((c) =>
        c.code === code ? { ...c, rate: newRate } : c
      ),
    });
    toast.success('Taux mis à jour');
  };

  const handleAddWallet = () => {
    if (!walletForm.name) {
      toast.error('Veuillez entrer un nom');
      return;
    }

    addWallet({
      name: walletForm.name,
      color: walletForm.color,
      icon: walletForm.icon,
      description: walletForm.description,
    });

    toast.success(`Portefeuille "${walletForm.name}" créé! 💼`);
    setIsAddWalletOpen(false);
    setWalletForm({ name: '', color: '#FFB6D9', icon: '💰', description: '' });
  };

  const handleUpdateWallet = () => {
    if (!editingWallet || !walletForm.name) {
      return;
    }

    updateWallet(editingWallet.id, {
      name: walletForm.name,
      color: walletForm.color,
      icon: walletForm.icon,
      description: walletForm.description,
    });

    toast.success('Portefeuille mis à jour!');
    setIsEditWalletOpen(false);
    setEditingWallet(null);
    setWalletForm({ name: '', color: '#FFB6D9', icon: '💰', description: '' });
  };

  const openEditWallet = (wallet: WalletType) => {
    setEditingWallet(wallet);
    setWalletForm({
      name: wallet.name,
      color: wallet.color,
      icon: wallet.icon,
      description: wallet.description || '',
    });
    setIsEditWalletOpen(true);
  };

  const handleDeleteWallet = (id: string, name: string) => {
    if (wallets.length <= 1) {
      toast.error('Vous devez avoir au moins un portefeuille');
      return;
    }

    if (confirm(`Supprimer le portefeuille "${name}" et toutes ses transactions?`)) {
      deleteWallet(id);
      toast.success('Portefeuille supprimé');
    }
  };

  const convertAmount = (amount: number, toCurrency: CurrencyRate) => {
    return amount * toCurrency.rate;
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

        <Tabs defaultValue="general" className="mb-6">
          <TabsList className="w-full grid grid-cols-3 rounded-2xl">
            <TabsTrigger value="general" className="rounded-2xl">Général</TabsTrigger>
            <TabsTrigger value="wallets" className="rounded-2xl">Portefeuilles</TabsTrigger>
            <TabsTrigger value="currencies" className="rounded-2xl">Devises</TabsTrigger>
          </TabsList>

          {/* Onglet Général */}
          <TabsContent value="general" className="space-y-6 mt-6">
            {/* Budget mensuel */}
            <Card className="border-none shadow-lg">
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
            <Card className="border-none shadow-lg">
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
            <Card className="border-none shadow-lg">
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
                  <span className="text-sm text-muted-foreground">Portefeuilles</span>
                  <span className="font-semibold">{wallets.length}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Devise par défaut</span>
                  <span className="font-semibold">{settings.defaultCurrencyCode}</span>
                </div>
              </CardContent>
            </Card>

            {/* Zone dangereuse */}
            <Card className="border-none shadow-lg bg-gradient-to-br from-[#FF9AA2]/5 to-[#FF9AA2]/10">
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
          </TabsContent>

          {/* Onglet Portefeuilles */}
          <TabsContent value="wallets" className="space-y-4 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Mes portefeuilles</h3>
              <Dialog open={isAddWalletOpen} onOpenChange={setIsAddWalletOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    className="rounded-full bg-gradient-to-r from-[#D4ADFC] to-[#B4D4FF] hover:opacity-90"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Ajouter
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md rounded-3xl">
                  <DialogHeader>
                    <DialogTitle>Nouveau portefeuille</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="wallet-name">Nom</Label>
                      <Input
                        id="wallet-name"
                        value={walletForm.name}
                        onChange={(e) => setWalletForm({ ...walletForm, name: e.target.value })}
                        className="rounded-2xl mt-2"
                        placeholder="Ex: Voyage 2026"
                      />
                    </div>
                    <div>
                      <Label htmlFor="wallet-icon">Icône (émoji)</Label>
                      <Input
                        id="wallet-icon"
                        value={walletForm.icon}
                        onChange={(e) => setWalletForm({ ...walletForm, icon: e.target.value })}
                        className="rounded-2xl mt-2"
                        placeholder="Ex: 🌍"
                      />
                    </div>
                    <div>
                      <Label htmlFor="wallet-color">Couleur</Label>
                      <div className="flex gap-2 mt-2">
                        {['#FFB6D9', '#B4D4FF', '#D4ADFC', '#B8E8D4', '#FFD4B2', '#FFF9CC'].map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setWalletForm({ ...walletForm, color })}
                            className={`w-8 h-8 rounded-full ${walletForm.color === color ? 'ring-2 ring-offset-2 ring-current' : ''}`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="wallet-description">Description (optionnel)</Label>
                      <Input
                        id="wallet-description"
                        value={walletForm.description}
                        onChange={(e) => setWalletForm({ ...walletForm, description: e.target.value })}
                        className="rounded-2xl mt-2"
                        placeholder="Ex: Budget voyage Japon"
                      />
                    </div>
                    <Button
                      onClick={handleAddWallet}
                      className="w-full rounded-full bg-gradient-to-r from-[#D4ADFC] to-[#B4D4FF] hover:opacity-90"
                    >
                      Créer
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Dialog d'édition */}
            <Dialog open={isEditWalletOpen} onOpenChange={setIsEditWalletOpen}>
              <DialogContent className="max-w-md rounded-3xl">
                <DialogHeader>
                  <DialogTitle>Modifier le portefeuille</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-wallet-name">Nom</Label>
                    <Input
                      id="edit-wallet-name"
                      value={walletForm.name}
                      onChange={(e) => setWalletForm({ ...walletForm, name: e.target.value })}
                      className="rounded-2xl mt-2"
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
                          walletForm.icon === icon ? 'bg-accent ring-2 ring-primary' : ''
                        }`}
                        onClick={() => setWalletForm({ ...walletForm, icon })}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
                  <div>
                    <Label htmlFor="edit-wallet-color">Couleur</Label>
                    <div className="flex gap-2 mt-2">
                      {['#FFB6D9', '#B4D4FF', '#D4ADFC', '#B8E8D4', '#FFD4B2', '#FFF9CC'].map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setWalletForm({ ...walletForm, color })}
                          className={`w-8 h-8 rounded-full ${walletForm.color === color ? 'ring-2 ring-offset-2 ring-current' : ''}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="edit-wallet-description">Description</Label>
                    <Input
                      id="edit-wallet-description"
                      value={walletForm.description}
                      onChange={(e) => setWalletForm({ ...walletForm, description: e.target.value })}
                      className="rounded-2xl mt-2"
                    />
                  </div>
                  <Button
                    onClick={handleUpdateWallet}
                    className="w-full rounded-full bg-gradient-to-r from-[#D4ADFC] to-[#B4D4FF] hover:opacity-90"
                  >
                    Sauvegarder
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <div className="space-y-3">
              {wallets.map((wallet) => (
                <Card key={wallet.id} className="border-none shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: `${wallet.color}20` }}
                      >
                        {wallet.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{wallet.name}</p>
                        {wallet.description && (
                          <p className="text-xs text-muted-foreground truncate">{wallet.description}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => openEditWallet(wallet)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-[#FF9AA2] hover:text-[#FF9AA2]"
                          onClick={() => handleDeleteWallet(wallet.id, wallet.name)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Onglet Devises */}
          <TabsContent value="currencies" className="space-y-4 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Gestion des devises</h3>
              <Dialog open={isAddCurrencyOpen} onOpenChange={setIsAddCurrencyOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    className="rounded-full bg-gradient-to-r from-[#B8E8D4] to-[#B4D4FF] hover:opacity-90"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Ajouter
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md rounded-3xl">
                  <DialogHeader>
                    <DialogTitle>Nouvelle devise</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="currency-code">Code (ex: USD)</Label>
                      <Input
                        id="currency-code"
                        value={currencyForm.code}
                        onChange={(e) => setCurrencyForm({ ...currencyForm, code: e.target.value })}
                        className="rounded-2xl mt-2"
                        placeholder="USD"
                        maxLength={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="currency-name">Nom</Label>
                      <Input
                        id="currency-name"
                        value={currencyForm.name}
                        onChange={(e) => setCurrencyForm({ ...currencyForm, name: e.target.value })}
                        className="rounded-2xl mt-2"
                        placeholder="Dollar américain"
                      />
                    </div>
                    <div>
                      <Label htmlFor="currency-symbol">Symbole</Label>
                      <Input
                        id="currency-symbol"
                        value={currencyForm.symbol}
                        onChange={(e) => setCurrencyForm({ ...currencyForm, symbol: e.target.value })}
                        className="rounded-2xl mt-2"
                        placeholder="$"
                      />
                    </div>
                    <div>
                      <Label htmlFor="currency-rate">Taux de conversion (par rapport à {settings.defaultCurrencyCode})</Label>
                      <Input
                        id="currency-rate"
                        type="number"
                        step="0.0001"
                        value={currencyForm.rate}
                        onChange={(e) => setCurrencyForm({ ...currencyForm, rate: e.target.value })}
                        className="rounded-2xl mt-2"
                        placeholder="1.08"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        1 {settings.defaultCurrencyCode} = ? {currencyForm.code || 'devise'}
                      </p>
                    </div>
                    <Button
                      onClick={handleAddCurrency}
                      className="w-full rounded-full bg-gradient-to-r from-[#B8E8D4] to-[#B4D4FF] hover:opacity-90"
                    >
                      Ajouter
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="border-none shadow-lg mb-4">
              <CardHeader>
                <CardTitle className="text-sm">Devise par défaut</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{settings.defaultCurrencyCode} {settings.currency}</span>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {settings.currencyRates.map((currency) => (
                <Card key={currency.code} className="border-none shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold">{currency.code} {currency.symbol}</p>
                        <p className="text-xs text-muted-foreground">{currency.name}</p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-[#FF9AA2] hover:text-[#FF9AA2]"
                        onClick={() => handleDeleteCurrency(currency.code)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Taux:</span>
                      <Input
                        type="number"
                        step="0.0001"
                        value={currency.rate}
                        onChange={(e) => handleUpdateCurrencyRate(currency.code, parseFloat(e.target.value))}
                        className="rounded-2xl h-8 text-sm flex-1"
                      />
                      <span className="text-sm text-muted-foreground whitespace-nowrap">
                        1 {settings.defaultCurrencyCode} = {currency.rate} {currency.code}
                      </span>
                    </div>
                    <div className="mt-2 p-2 rounded-xl bg-gradient-to-r from-[#B8E8D4]/10 to-[#B4D4FF]/10">
                      <p className="text-xs text-muted-foreground">
                        Exemple: 100{settings.currency} = {convertAmount(100, currency).toFixed(2)}{currency.symbol}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {settings.currencyRates.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">Aucune devise ajoutée</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Informations */}
        <div className="text-center text-sm text-muted-foreground space-y-1">
          <p>✨ Budget Kawaii App ✨</p>
          <p>Version 1.1.0</p>
          <p>Fait avec 💖 et beaucoup de couleurs pastel</p>
        </div>
      </motion.div>
    </div>
  );
}
