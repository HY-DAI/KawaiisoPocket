import React, { useState } from "react";
import { useCurrencyConverter } from "../hooks/useCurrencyConverter";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { ArrowRightLeft } from "lucide-react";

interface AmountWithConversionProps {
  amount: number;
  className?: string;
  showConversions?: boolean;
}

export function AmountWithConversion({
  amount,
  className = "",
  showConversions = false,
}: AmountWithConversionProps) {
  const {
    formatAmount,
    formatWithConversions,
    availableCurrencies,
  } = useCurrencyConverter();
  const [isOpen, setIsOpen] = useState(false);

  const { default: defaultAmount, conversions } =
    formatWithConversions(amount);

  if (!showConversions || availableCurrencies.length === 0) {
    return <span className={className}>{defaultAmount}</span>;
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          className={`${className} inline-flex items-center gap-1 cursor-pointer hover:opacity-70 transition-opacity`}
        >
          <span>{defaultAmount}</span>
          <ArrowRightLeft className="w-3 h-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-3 rounded-2xl"
        align="end"
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground mb-2">
            Conversions
          </p>
          {conversions.map((conv) => (
            <div
              key={conv.code}
              className="flex items-center justify-between gap-4 text-sm"
            >
              <span className="text-muted-foreground">
                {conv.code}
              </span>
              <span className="font-semibold">
                {conv.amount.toFixed(2)}
                {conv.symbol}
              </span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}