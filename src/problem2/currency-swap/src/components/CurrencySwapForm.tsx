import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowUpDown, Loader2 } from "lucide-react";
import { CurrencySelect } from "@/components/CurrencySelect";
import { useCurrencies } from "@/hooks/useCurrencies";
import { toast } from "sonner";

export const CurrencySwapForm = () => {
  const { currencies, loading, error, calculateExchangeRate } = useCurrencies();
  const [fromCurrency, setFromCurrency] = useState<string>("");
  const [toCurrency, setToCurrency] = useState<string>("");
  const [fromAmount, setFromAmount] = useState<string>("");
  const [toAmount, setToAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>("");

  // Set default currencies when currencies are loaded
  useEffect(() => {
    if (currencies.length > 0 && !fromCurrency && !toCurrency) {
      const hasUSD = currencies.some((c) => c.symbol === "USD");
      const hasETH = currencies.some((c) => c.symbol === "ETH");
      
      if (hasUSD) setFromCurrency("USD");
      if (hasETH) setToCurrency("ETH");
    }
  }, [currencies, fromCurrency, toCurrency]);

  // Calculate exchange rate and update toAmount when inputs change
  useEffect(() => {
    if (
      fromCurrency &&
      toCurrency &&
      fromAmount &&
      !isNaN(Number(fromAmount))
    ) {
      const rate = calculateExchangeRate(fromCurrency, toCurrency);
      if (rate > 0) {
        const calculatedAmount = Number(fromAmount) * rate;
        setToAmount(calculatedAmount.toFixed(6));
      } else {
        setToAmount("0");
      }
    } else {
      setToAmount("");
    }
  }, [fromCurrency, toCurrency, fromAmount, calculateExchangeRate]);

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setFromAmount(toAmount);
    setFormError("");
  };

  const validateForm = (): boolean => {
    if (!fromCurrency) {
      setFormError("Please select a currency to swap from");
      return false;
    }
    if (!toCurrency) {
      setFormError("Please select a currency to swap to");
      return false;
    }
    if (!fromAmount || isNaN(Number(fromAmount)) || Number(fromAmount) <= 0) {
      setFormError("Please enter a valid amount");
      return false;
    }
    if (fromCurrency === toCurrency) {
      setFormError("Cannot swap to the same currency");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Simulate API call
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Success simulation
      toast.success("Swap Successful!", {
        description: `Successfully swapped ${fromAmount} ${fromCurrency} to ${toAmount} ${toCurrency}`,
      });

    } catch {
      setFormError("Swap failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getExchangeRateText = () => {
    if (fromCurrency && toCurrency) {
      const rate = calculateExchangeRate(fromCurrency, toCurrency);
      if (rate > 0) {
        return `1 ${fromCurrency} = ${rate.toFixed(6)} ${toCurrency}`;
      }
    }
    return "";
  };

  if (loading) {
    return (
      <Card className="w-full max-w-md mx-auto shadow-xl border-0">
        <CardContent className="flex flex-col items-center justify-center p-12 space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium">Loading currencies...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-md mx-auto shadow-xl border-0">
        <CardContent className="p-8">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl">⚠️</span>
            </div>
            <p className="text-destructive font-semibold">Failed to load currencies</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto shadow-xl border-0">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-2xl font-bold text-start">
          Currency Swap
        </CardTitle>
        <CardDescription className="text-start">
          Swap your digital assets instantly with real-time exchange rates
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* From Currency Section */}
          <div className="space-y-2">
            <Label htmlFor="from-currency" className="text-sm font-medium">From</Label>
            <div className="flex border rounded-lg bg-background h-14 transition-all hover:border-primary/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <Input
                id="from-amount"
                type="number"
                placeholder="0.00"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                min="0"
                step="any"
                className="h-14 text-xl font-semibold border-0 focus-visible:ring-0 flex-1 rounded-r-none shadow-none bg-transparent"
              />
              <div className="border-l">
                <CurrencySelect
                  currencies={currencies}
                  value={fromCurrency}
                  onValueChange={setFromCurrency}
                  placeholder="Select"
                />
              </div>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center -my-3 relative z-10">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleSwapCurrencies}
              className="rounded-full h-10 w-10 bg-background hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-md hover:shadow-lg hover:scale-110 disabled:hover:scale-100"
              disabled={!fromCurrency && !toCurrency}
            >
              <ArrowUpDown className="h-5 w-5" />
            </Button>
          </div>

          {/* To Currency Section */}
          <div className="space-y-2">
            <Label htmlFor="to-currency" className="text-sm font-medium">To</Label>
            <div className="flex border rounded-lg bg-muted/50 h-14 transition-all hover:border-primary/50">
              <Input
                id="to-amount"
                type="number"
                placeholder="0.00"
                value={toAmount}
                readOnly
                className="h-14 text-xl font-semibold border-0 focus-visible:ring-0 flex-1 rounded-r-none bg-transparent shadow-none text-muted-foreground"
              />
              <div className="border-l">
                <CurrencySelect
                  currencies={currencies}
                  value={toCurrency}
                  onValueChange={setToCurrency}
                  placeholder="Select"
                />
              </div>
            </div>
          </div>

          {/* Exchange Rate Display */}
          {getExchangeRateText() && (
            <div className="text-center text-sm bg-linear-to-br from-primary/5 to-primary/10 p-3 rounded-lg border border-primary/10 transition-all">
              <span className="text-muted-foreground font-medium">Exchange Rate</span>
              <div className="text-foreground font-bold mt-1 text-base">
                {getExchangeRateText()}
              </div>
            </div>
          )}

          {/* Error Message */}
          {formError && (
            <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20 animate-in slide-in-from-top-2">
              {formError}
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            size="lg"
            className="w-full h-12 text-base font-semibold shadow-md hover:shadow-lg transition-all"
            disabled={
              isSubmitting || !fromCurrency || !toCurrency || !fromAmount
            }
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing Swap...
              </>
            ) : (
              "Swap Currencies"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
