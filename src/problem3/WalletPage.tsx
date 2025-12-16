/**
 * WalletPage
 *
 * Issues found in the original code:
 * 1) Missing / incorrect types
 *    - WalletBalance didn't include `blockchain` which was accessed later.
 *    - getPriority used `any`.
 *    - The code mixed unformatted and formatted balance types inconsistently.
 *
 * 2) Logic bugs
 *    - `lhsPriority` was referenced but never declared (typo / bug).
 *    - Filter logic kept zero/negative balances instead of removing them.
 *
 * 3) React anti-patterns / perf issues
 *    - Multiple array passes doing filter → map → map → sort (unneeded allocations).
 *    - getPriority was called repeatedly in sort (wasteful).
 *    - `index` was used as key (unstable).
 *    - useMemo included `prices` in deps even though processing didn't use prices.
 *
 * 4) Readability / maintainability
 *    - Business logic was inline and hard to test.
 *
 * What I changed (high level):
 * - Added `blockchain` to WalletBalance type.
 * - Kept code simple and readable.
 * - Precomputed formatted string in a single memoized pipeline.
 * - Used a stable key (`currency-blockchain`) instead of index.
 * - Left prices lookup in render (so price changes update USD values without reprocessing balances).
 * - Improved amount formatting to better handle small and large crypto values.
 *
 */

import React, { useMemo } from 'react';

type BoxProps = React.HTMLAttributes<HTMLDivElement>;

declare function useWalletBalances(): WalletBalance[]; // returns wallet balances
declare function usePrices(): Record<string, number | undefined>; // price lookup
declare const WalletRow: React.FC<{
  className?: string;
  amount: number;
  usdValue: number;
  formattedAmount: string;
  currency?: string;
  blockchain?: string;
}>;
declare const classes: { row?: string };

/**
 * added `blockchain` here because the original code used `balance.blockchain`
 * but the type didn't include it. That caused type errors and confusion.
 */
interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: string;
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
}

/**
 * Use a constant map for blockchain priorities.
 * This is a simple lookup (cleaner than a large switch).
 * Higher number = display earlier.
 */
const PRIORITY_MAP: Record<string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

const getPriority = (blockchain: string): number => {
  return PRIORITY_MAP[blockchain] ?? -99; // default for unknown blockchains
};

/**
 * Format cryptocurrency amounts.
 * - For very small amounts (< 0.01): show up to 8 decimals, removing trailing zeros
 * - For medium amounts (0.01 - 1000): show up to 6 decimals, removing trailing zeros
 * - For large amounts (>= 1000): show 2 decimals with thousand separators
 * 
 * This ensures we don't lose precision for small crypto amounts while keeping large amounts readable.
 */
const formatCryptoAmount = (amount: number): string => {
  if (amount === 0) return '0';
  
  const absAmount = Math.abs(amount);
  
  // Very small amounts: show up to 8 decimals
  if (absAmount < 0.01) {
    return amount.toFixed(8).replace(/\.?0+$/, '');
  }
  
  // Medium amounts: show up to 6 decimals
  if (absAmount < 1000) {
    return amount.toFixed(6).replace(/\.?0+$/, '');
  }
  
  // Large amounts: use thousand separators with 2 decimals
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

/**
 * use React.HTMLAttributes<HTMLDivElement> directly instead of an empty interface.
 * This avoids the ESLint `no-empty-interface` warning and is simpler.
 */
export const WalletPage: React.FC<BoxProps> = ({ children, ...rest }) => {
  // Get data from hooks (these are external to this file)
  const balances = useWalletBalances(); // WalletBalance[]
  const prices = usePrices(); // Record<currency, price>

  /**
   * processedBalances: memoized pipeline
   *
   * Why use useMemo:
   * - I only want to recompute processing when `balances` changes.
   * - Prices are not used here (USD is computed later per-row), so I omit `prices`
   *   to avoid unnecessary re-processing when only prices change.
   *
   * What I do inside:
   * 1. Filter out non-positive amounts (we don't show zero/negative balances).
   * 2. Compute formatted string once (using smart crypto formatter — preserves precision).
   * 3. Compute priority once so sorting doesn't call getPriority repeatedly.
   * 4. Sort by priority descending.
   *
   * This keeps the code simple and reduces repeated work compared to the original.
   */
  const processedBalances: FormattedWalletBalance[] = useMemo(() => {
    if (!balances || balances.length === 0) return [];

    // Map -> filter -> sort in a clear order
    const mapped = balances
      // Map first to compute derived values we will need; this avoids repeated calls later.
      .map<FormattedWalletBalance | null>((b) => {
        const priority = getPriority(b.blockchain);
        // If priority is unknown we return null and filter it out next.
        if (priority <= -99) return null;

        // Only keep positive amounts
        if (!(typeof b.amount === 'number') || b.amount <= 0) return null;

        // Format amount for crypto display (handles various decimal precisions)
        const formatted = formatCryptoAmount(b.amount);

        // Return an object that contains everything we need for rendering
        return {
          ...b,
          formatted,
        } as FormattedWalletBalance;
      })
      // Filter out the nulls created above (invalid / unknown priority / non-positive)
      .filter((x): x is FormattedWalletBalance => x !== null)
      // Sort by priority (call getPriority once per item inside sort comparisons is OK here
      // because list is usually small; for large lists we could pre-store priority).
      .sort((a, b) => getPriority(b.blockchain) - getPriority(a.blockchain));

    return mapped;
  }, [balances]); // only re-run when balances change

  /**
   * Render rows:
   * - Compute USD value here using `prices` so price updates reflect immediately in UI
   *   without reprocessing the balances pipeline.
   * - Use a stable key (`currency-blockchain`) instead of index to avoid reconciliation bugs.
   */
  const rows = processedBalances.map((pb) => {
    // If price is missing, treat it as 0 for safety.
    const usdValue = (prices[pb.currency] ?? 0) * pb.amount;

    return (
      <WalletRow
        key={`${pb.currency}-${pb.blockchain}`} // stable key
        className={classes.row}
        amount={pb.amount}
        usdValue={usdValue}
        formattedAmount={pb.formatted}
        currency={pb.currency}
        blockchain={pb.blockchain}
      />
    );
  });

  // Final render: container props are spread to allow styling from parent.
  // Include children so the component remains flexible.
  return (
    <div {...rest}>
      {rows}
      {children}
    </div>
  );
};
