import { TrendingUp } from "lucide-react";

export const Header = () => {
  return (
    <div className="text-center mb-8">
      <div className="flex items-center justify-center gap-2 mb-2">
        <TrendingUp className="h-8 w-8" />
        <h1 className="text-4xl font-bold">CryptoSwap</h1>
      </div>
      <p className="text-muted-foreground text-sm">
        Exchange your digital currencies with live market rates
      </p>
    </div>
  );
};
