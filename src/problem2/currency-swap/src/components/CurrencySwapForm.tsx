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
import { ArrowUpDown, ArrowDown, Loader2 } from "lucide-react";
import { CurrencySelect } from "@/components/CurrencySelect";
import { useCurrencies } from "@/hooks/useCurrencies";

export const CurrencySwapForm = () => {
  const { currencies, loading, error, calculateExchangeRate } = useCurrencies();
  const [fromCurrency, setFromCurrency] = useState<string>("");
  const [toCurrency, setToCurrency] = useState<string>("");
  const [fromAmount, setFromAmount] = useState<string>("");
  const [toAmount, setToAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>("");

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
      alert(
        `Successfully swapped ${fromAmount} ${fromCurrency} to ${toAmount} ${toCurrency}!`
      );

      // Reset form
      setFromAmount("");
      setToAmount("");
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
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          Loading currencies...
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-8">
          <div className="text-center text-destructive">
            <p>Failed to load currencies</p>
            <p className="text-sm text-muted-foreground mt-2">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          Currency Swap
        </CardTitle>
        <CardDescription className="text-center">
          Swap your digital assets quickly and securely
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* From Currency Section */}
          <div className="space-y-2">
            <Label htmlFor="from-currency">From</Label>
            <div className="flex border rounded-md bg-background">
              <Input
                id="from-amount"
                placeholder="0"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                min="0"
                step="any"
                className="border-0 focus-visible:ring-0 flex-1 rounded-r-none"
              />
              <div>
                <CurrencySelect
                  currencies={currencies}
                  value={fromCurrency}
                  onValueChange={setFromCurrency}
                  placeholder="Select currency"
                />
              </div>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center py-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSwapCurrencies}
              className="rounded-full p-2 h-8 w-8"
              disabled={!fromCurrency && !toCurrency}
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>

          {/* To Currency Section */}
          <div className="space-y-2">
            <Label htmlFor="to-currency">To</Label>
            <div className="flex border rounded-md bg-muted">
              <Input
                id="to-amount"
                placeholder="0"
                value={toAmount}
                readOnly
                className="border-0 focus-visible:ring-0 flex-1 rounded-r-none bg-transparent shadow-none"
              />
              <div >
                <CurrencySelect
                  currencies={currencies}
                  value={toCurrency}
                  onValueChange={setToCurrency}
                  placeholder="Select currency"
                />
              </div>
            </div>
          </div>

          {/* Exchange Rate Display */}
          {getExchangeRateText() && (
            <div className="text-center text-sm text-muted-foreground bg-muted/50 p-2 rounded">
              <ArrowDown className="h-3 w-3 inline mr-1" />
              {getExchangeRateText()}
            </div>
          )}

          {/* Error Message */}
          {formError && (
            <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {formError}
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={
              isSubmitting || !fromCurrency || !toCurrency || !fromAmount
            }
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
