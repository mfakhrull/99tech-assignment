import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Currency } from "@/types/currency";

interface CurrencySelectProps {
  currencies: Currency[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const CurrencySelect = ({ 
  currencies, 
  value, 
  onValueChange, 
  placeholder = "Select currency",
  disabled = false 
}: CurrencySelectProps) => {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {currencies.map((currency) => (
          <SelectItem key={currency.symbol} value={currency.symbol}>
            <div className="flex items-center gap-2">
              <img 
                src={currency.icon} 
                alt={currency.symbol}
                className="w-5 h-5 rounded-full"
                onError={(e) => {
                  // Fallback to a simple colored circle if icon fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div 
                className="w-5 h-5 bg-linear-to-br from-blue-500 to-purple-600 rounded-full items-center justify-center text-xs text-white font-bold hidden"
              >
                {currency.symbol.charAt(0)}
              </div>
              <div className="flex flex-col">
                <span className="font-medium">{currency.symbol}</span>
                <span className="text-sm text-muted-foreground">{currency.name}</span>
              </div>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};