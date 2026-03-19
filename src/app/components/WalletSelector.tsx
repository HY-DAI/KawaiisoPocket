import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Wallet2 } from 'lucide-react';

export function WalletSelector() {
  const { wallets, activeWalletId, setActiveWallet } = useBudget();

  const activeWallet = wallets.find((w) => w.id === activeWalletId);

  return (
    <div className="flex items-center gap-3">
      <Wallet2 className="w-5 h-5 text-[#D4ADFC]" />
      <Select value={activeWalletId} onValueChange={setActiveWallet}>
        <SelectTrigger className="flex-1 rounded-2xl">
          <SelectValue>
            <div className="flex items-center gap-2">
              <span>{activeWallet?.icon}</span>
              <span>{activeWallet?.name}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {wallets.map((wallet) => (
            <SelectItem key={wallet.id} value={wallet.id}>
              <div className="flex items-center gap-2">
                <span>{wallet.icon}</span>
                <span>{wallet.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
