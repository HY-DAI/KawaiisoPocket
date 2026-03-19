import { useBudget } from '../context/BudgetContext';
import { CurrencyRate } from '../types';

export function useCurrencyConverter() {
  const { settings } = useBudget();

  const convertAmount = (amount: number, toCurrency: CurrencyRate) => {
    return amount * toCurrency.rate;
  };

  const formatAmount = (amount: number, currencySymbol?: string) => {
    const symbol = currencySymbol || settings.currency;
    return `${amount.toFixed(2)}${symbol}`;
  };

  const formatWithConversions = (amount: number) => {
    const conversions = settings.currencyRates.map((currency) => ({
      code: currency.code,
      symbol: currency.symbol,
      amount: convertAmount(amount, currency),
    }));

    return {
      default: formatAmount(amount),
      conversions,
    };
  };

  return {
    convertAmount,
    formatAmount,
    formatWithConversions,
    availableCurrencies: settings.currencyRates,
    defaultCurrency: settings.currency,
    defaultCurrencyCode: settings.defaultCurrencyCode,
  };
}
