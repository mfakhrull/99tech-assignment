import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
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
  // Convert currencies to combobox options
  const options: ComboboxOption[] = currencies.map((currency) => ({
    value: currency.symbol,
    label: currency.symbol,
    icon: currency.icon,
  }));

  // Custom render function for currency options
  const renderCurrencyOption = (option: ComboboxOption) => (
    <div className="flex items-center gap-2.5">
      <img 
        src={option.icon} 
        alt={option.label}
        className="w-6 h-6 rounded-full object-cover ring-1 ring-border"
        onError={(e) => {
          // Fallback to a simple colored circle if icon fails to load
          const target = e.target as HTMLImageElement;
          target.style.display = 'none';
          const fallback = target.nextElementSibling as HTMLElement;
          if (fallback) fallback.style.display = 'flex';
        }}
      />
      <div 
        className="w-6 h-6 bg-linear-to-br from-blue-500 to-purple-600 rounded-full items-center justify-center text-xs text-white font-bold hidden"
      >
        {option.label.charAt(0)}
      </div>
      <span className="font-semibold">{option.label}</span>
    </div>
  );

  return (
    <Combobox
      options={options}
      value={value}
      onValueChange={onValueChange}
      placeholder={placeholder}
      searchPlaceholder="Search currency..."
      emptyText="No currency found."
      disabled={disabled}
      triggerClassName="border-0 focus:ring-0 focus-visible:ring-0 rounded-l-none min-w-[140px] shadow-none h-14 bg-transparent hover:bg-accent/50 transition-colors"
      contentClassName="w-[280px]"
      renderOption={renderCurrencyOption}
    />
  );
};