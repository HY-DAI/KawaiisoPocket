export type TransactionType = 'expense' | 'income';

export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'check' | 'other';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  paymentMethod: PaymentMethod;
  date: string;
  description?: string;
  notes?: string;
  walletId: string; // Nouveau: ID du portefeuille associé
}

export interface MonthlyBudget {
  amount: number;
  alertThreshold: number; // Pourcentage (ex: 90 pour 90%)
}

export interface Wallet {
  id: string;
  name: string;
  color: string;
  icon: string;
  description?: string;
}

export interface CurrencyRate {
  code: string; // Code de la devise (ex: USD, GBP, JPY)
  name: string; // Nom de la devise
  symbol: string; // Symbole (ex: $, £, ¥)
  rate: number; // Taux par rapport à la devise par défaut
}

export interface AppSettings {
  monthlyBudget?: MonthlyBudget;
  currency: string;
  defaultCurrencyCode: string; // Code de la devise par défaut (ex: EUR)
  currencyRates: CurrencyRate[]; // Taux de conversion des devises
}