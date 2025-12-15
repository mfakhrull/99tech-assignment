export interface CurrencyPrice {
  currency: string;
  date: string;
  price: number;
}

export interface Currency {
  symbol: string;
  name: string;
  price: number;
  icon?: string;
}

export interface SwapFormData {
  fromCurrency: string;
  toCurrency: string;
  fromAmount: number;
  toAmount: number;
}