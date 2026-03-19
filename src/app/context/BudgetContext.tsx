import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Category, AppSettings, TransactionType, PaymentMethod, Wallet, CurrencyRate } from '../types';

interface BudgetContextType {
  transactions: Transaction[];
  categories: Category[];
  settings: AppSettings;
  wallets: Wallet[];
  activeWalletId: string;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  addWallet: (wallet: Omit<Wallet, 'id'>) => void;
  updateWallet: (id: string, wallet: Partial<Wallet>) => void;
  deleteWallet: (id: string) => void;
  setActiveWallet: (id: string) => void;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'Alimentation', color: '#FFB6D9', icon: '🍜', type: 'expense' },
  { name: 'Transport', color: '#B4D4FF', icon: '🚗', type: 'expense' },
  { name: 'Loisirs', color: '#D4ADFC', icon: '🎮', type: 'expense' },
  { name: 'Santé', color: '#B8E8D4', icon: '💊', type: 'expense' },
  { name: 'Logement', color: '#FFD4B2', icon: '🏠', type: 'expense' },
  { name: 'Shopping', color: '#FFF9CC', icon: '🛍️', type: 'expense' },
  { name: 'Salaire', color: '#B8E8D4', icon: '💰', type: 'income' },
  { name: 'Freelance', color: '#D4ADFC', icon: '💼', type: 'income' },
  { name: 'Autres revenus', color: '#B4D4FF', icon: '✨', type: 'income' },
];

const DEFAULT_WALLET: Omit<Wallet, 'id'> = {
  name: 'Principal',
  color: '#FFB6D9',
  icon: '💰',
  description: 'Portefeuille principal',
};

const DEFAULT_CURRENCY_RATES: CurrencyRate[] = [
  { code: 'USD', name: 'Dollar américain', symbol: '$', rate: 1.08 },
  { code: 'GBP', name: 'Livre sterling', symbol: '£', rate: 0.86 },
  { code: 'JPY', name: 'Yen japonais', symbol: '¥', rate: 163.5 },
  { code: 'CHF', name: 'Franc suisse', symbol: 'CHF', rate: 0.95 },
];

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [activeWalletId, setActiveWalletId] = useState<string>('');
  const [settings, setSettings] = useState<AppSettings>({
    currency: '€',
    defaultCurrencyCode: 'EUR',
    currencyRates: DEFAULT_CURRENCY_RATES,
  });

  // Charger les données depuis localStorage au montage
  useEffect(() => {
    const storedTransactions = localStorage.getItem('budget_transactions');
    const storedCategories = localStorage.getItem('budget_categories');
    const storedSettings = localStorage.getItem('budget_settings');
    const storedWallets = localStorage.getItem('budget_wallets');
    const storedActiveWalletId = localStorage.getItem('budget_active_wallet');

    // Charger ou initialiser les portefeuilles en premier
    let initialWalletId = '';
    if (storedWallets) {
      const parsedWallets = JSON.parse(storedWallets);
      setWallets(parsedWallets);
      if (storedActiveWalletId) {
        setActiveWalletId(storedActiveWalletId);
        initialWalletId = storedActiveWalletId;
      } else if (parsedWallets.length > 0) {
        setActiveWalletId(parsedWallets[0].id);
        initialWalletId = parsedWallets[0].id;
      }
    } else {
      // Initialiser avec le portefeuille par défaut
      const initialWallet: Wallet = {
        ...DEFAULT_WALLET,
        id: 'wallet-0',
      };
      setWallets([initialWallet]);
      setActiveWalletId(initialWallet.id);
      initialWalletId = initialWallet.id;
      localStorage.setItem('budget_wallets', JSON.stringify([initialWallet]));
      localStorage.setItem('budget_active_wallet', initialWallet.id);
    }

    // Charger les transactions et migrer si nécessaire
    if (storedTransactions) {
      const parsedTransactions = JSON.parse(storedTransactions);
      // Migration: ajouter walletId aux anciennes transactions
      const migratedTransactions = parsedTransactions.map((txn: Transaction) => {
        if (!txn.walletId) {
          return { ...txn, walletId: initialWalletId };
        }
        return txn;
      });
      setTransactions(migratedTransactions);
      // Sauvegarder les transactions migrées
      if (JSON.stringify(parsedTransactions) !== JSON.stringify(migratedTransactions)) {
        localStorage.setItem('budget_transactions', JSON.stringify(migratedTransactions));
      }
    }

    if (storedCategories) {
      setCategories(JSON.parse(storedCategories));
    } else {
      // Initialiser avec les catégories par défaut
      const initialCategories = DEFAULT_CATEGORIES.map((cat, index) => ({
        ...cat,
        id: `cat-${index}`,
      }));
      setCategories(initialCategories);
      localStorage.setItem('budget_categories', JSON.stringify(initialCategories));
    }

    if (storedSettings) {
      const parsedSettings = JSON.parse(storedSettings);
      // S'assurer que les nouvelles propriétés existent
      setSettings({
        ...parsedSettings,
        defaultCurrencyCode: parsedSettings.defaultCurrencyCode || 'EUR',
        currencyRates: parsedSettings.currencyRates || DEFAULT_CURRENCY_RATES,
      });
    }
  }, []);

  // Sauvegarder les transactions dans localStorage
  useEffect(() => {
    if (transactions.length > 0 || localStorage.getItem('budget_transactions')) {
      localStorage.setItem('budget_transactions', JSON.stringify(transactions));
    }
  }, [transactions]);

  // Sauvegarder les catégories dans localStorage
  useEffect(() => {
    if (categories.length > 0) {
      localStorage.setItem('budget_categories', JSON.stringify(categories));
    }
  }, [categories]);

  // Sauvegarder les portefeuilles dans localStorage
  useEffect(() => {
    if (wallets.length > 0) {
      localStorage.setItem('budget_wallets', JSON.stringify(wallets));
    }
  }, [wallets]);

  // Sauvegarder le portefeuille actif dans localStorage
  useEffect(() => {
    if (activeWalletId) {
      localStorage.setItem('budget_active_wallet', activeWalletId);
    }
  }, [activeWalletId]);

  // Sauvegarder les paramètres dans localStorage
  useEffect(() => {
    localStorage.setItem('budget_settings', JSON.stringify(settings));
  }, [settings]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setTransactions((prev) => [...prev, newTransaction]);
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions((prev) =>
      prev.map((txn) => (txn.id === id ? { ...txn, ...updates } : txn))
    );
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((txn) => txn.id !== id));
  };

  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...category,
      id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setCategories((prev) => [...prev, newCategory]);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...updates } : cat))
    );
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const addWallet = (wallet: Omit<Wallet, 'id'>) => {
    const newWallet: Wallet = {
      ...wallet,
      id: `wallet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setWallets((prev) => [...prev, newWallet]);
  };

  const updateWallet = (id: string, updates: Partial<Wallet>) => {
    setWallets((prev) =>
      prev.map((wallet) => (wallet.id === id ? { ...wallet, ...updates } : wallet))
    );
  };

  const deleteWallet = (id: string) => {
    // Ne pas supprimer si c'est le dernier portefeuille
    if (wallets.length <= 1) {
      return;
    }
    
    // Supprimer toutes les transactions associées
    setTransactions((prev) => prev.filter((txn) => txn.walletId !== id));
    
    setWallets((prev) => prev.filter((wallet) => wallet.id !== id));
    
    // Si on supprime le portefeuille actif, basculer sur le premier disponible
    if (activeWalletId === id) {
      const remainingWallets = wallets.filter((wallet) => wallet.id !== id);
      if (remainingWallets.length > 0) {
        setActiveWalletId(remainingWallets[0].id);
      }
    }
  };

  const setActiveWallet = (id: string) => {
    setActiveWalletId(id);
  };

  return (
    <BudgetContext.Provider
      value={{
        transactions,
        categories,
        settings,
        wallets,
        activeWalletId,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        updateCategory,
        deleteCategory,
        updateSettings,
        addWallet,
        updateWallet,
        deleteWallet,
        setActiveWallet,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const context = useContext(BudgetContext);
  if (context === undefined) {
    throw new Error('useBudget must be used within a BudgetProvider');
  }
  return context;
}