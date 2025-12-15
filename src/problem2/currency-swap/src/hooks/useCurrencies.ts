import { useState, useEffect } from 'react';
import type { Currency, CurrencyPrice } from '@/types/currency';

const PRICES_URL = 'https://interview.switcheo.com/prices.json';
const TOKEN_ICONS_BASE_URL = 'https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens';

// Currency display names mapping
const CURRENCY_NAMES: Record<string, string> = {
  ETH: 'Ethereum',
  USDC: 'USD Coin',
  WBTC: 'Wrapped Bitcoin',
  USD: 'US Dollar',
  ATOM: 'Cosmos',
  OSMO: 'Osmosis',
  SWTH: 'Switcheo',
  BLUR: 'Blur',
  bNEO: 'Binance NEO',
  BUSD: 'Binance USD',
  GMX: 'GMX',
  LUNA: 'Luna',
  EVMOS: 'Evmos',
  ZIL: 'Zilliqa',
  // Add more as needed
};

export const useCurrencies = () => {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        setLoading(true);
        const response = await fetch(PRICES_URL);
        
        if (!response.ok) {
          throw new Error('Failed to fetch currency data');
        }

        const data: CurrencyPrice[] = await response.json();
        
        // Get the latest price for each currency (in case of duplicates)
        const latestPrices = data.reduce((acc, item) => {
          if (!acc[item.currency] || new Date(item.date) > new Date(acc[item.currency].date)) {
            acc[item.currency] = item;
          }
          return acc;
        }, {} as Record<string, CurrencyPrice>);

        // Convert to Currency format
        const currencyList: Currency[] = Object.values(latestPrices).map(item => ({
          symbol: item.currency,
          name: CURRENCY_NAMES[item.currency] || item.currency,
          price: item.price,
          icon: `${TOKEN_ICONS_BASE_URL}/${item.currency}.svg`
        }));

        // Sort by symbol for better UX
        currencyList.sort((a, b) => a.symbol.localeCompare(b.symbol));
        
        setCurrencies(currencyList);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCurrencies();
  }, []);

  const getCurrencyBySymbol = (symbol: string): Currency | undefined => {
    return currencies.find(currency => currency.symbol === symbol);
  };

  const calculateExchangeRate = (fromSymbol: string, toSymbol: string): number => {
    const fromCurrency = getCurrencyBySymbol(fromSymbol);
    const toCurrency = getCurrencyBySymbol(toSymbol);
    
    if (!fromCurrency || !toCurrency) return 0;
    
    return fromCurrency.price / toCurrency.price;
  };

  return {
    currencies,
    loading,
    error,
    getCurrencyBySymbol,
    calculateExchangeRate,
  };
};