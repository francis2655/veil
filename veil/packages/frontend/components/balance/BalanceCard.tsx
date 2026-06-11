import { useEffect, useState } from "react";
import { LockIcon, UnlockIcon } from "../icons";
import { useBalanceRevealStore } from "../../lib/store/useStore";
import { calculateBalance, formatCents } from "../../lib/store/mockData";
import { Skeleton } from "../shared/utils";

interface BalanceCardProps {
  groupId: string;
  userAddress: string;
  expenses: any[];
  onReveal?: () => void;
  debtBreakdown?: Array<{ address: string; amount: number }>;
}

export default function BalanceCard({
  groupId,
  userAddress,
  expenses,
  onReveal,
  debtBreakdown,
}: BalanceCardProps) {
  const [timeLeft, setTimeLeft] = useState<number>(300);
  const { isBalanceRevealed, getRevealedBalance, revealBalance, lockBalance } =
    useBalanceRevealStore();

  const revealed = isBalanceRevealed(groupId);
  const revealedBalance = revealed ? getRevealedBalance(groupId) || 0 : 0;

  useEffect(() => {
    if (!revealed) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          lockBalance(groupId);
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [revealed, groupId, lockBalance]);

  const handleReveal = () => {
    const balance = calculateBalance(groupId, userAddress, expenses);
    revealBalance(groupId, balance);
    if (onReveal) onReveal();
  };

  const isOwed = revealedBalance > 0;
  const displayAmount = formatCents(Math.abs(revealedBalance));
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  if (!revealed) {
    return (
      <div className="relative overflow-hidden rounded-lg bg-locked-bg border border-border p-6 sm:p-8">
        <div className="absolute top-4 right-4">
          <div className="flex gap-1">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-2 w-2 animate-pulse rounded-full bg-locked"
                style={{ animationDelay: `${i * 100}ms` }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-text-secondary">
            <LockIcon size={20} />
            <span className="text-sm font-medium">Your balance</span>
          </div>

          <div className="space-y-2">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>

          <button
            onClick={handleReveal}
            className="w-full rounded-md bg-accent px-4 py-3 text-center font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Reveal balance
          </button>

          <p className="text-xs text-text-tertiary">
            Your balance is encrypted. Sign to decrypt it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-surface border border-border p-6 sm:p-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UnlockIcon size={20} className="text-accent" />
          <span
            className={`text-sm font-medium ${isOwed ? "text-positive" : "text-negative"}`}
          >
            {isOwed ? "You are owed" : "You owe"}
          </span>
        </div>

        <div
          className={`text-xs font-mono ${timeLeft <= 60 ? "text-warning" : "text-text-secondary"}`}
        >
          {minutes}:{seconds.toString().padStart(2, "0")}
        </div>
      </div>

      <div
        className={`text-3xl font-bold font-mono ${
          isOwed ? "text-positive" : "text-negative"
        } tabular-nums`}
      >
        {displayAmount}
      </div>

      {debtBreakdown && debtBreakdown.length > 0 && (
        <div className="space-y-2 border-t border-border-subtle pt-4">
          {debtBreakdown.map((debt) => (
            <div
              key={debt.address}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-text-secondary font-mono">
                {debt.address}
              </span>
              <span
                className={`font-semibold ${
                  (isOwed && debt.amount > 0) || (!isOwed && debt.amount < 0)
                    ? "text-positive"
                    : "text-negative"
                }`}
              >
                {formatCents(Math.abs(debt.amount))}
              </span>
            </div>
          ))}
        </div>
      )}

      {!isOwed && (
        <button className="w-full rounded-md bg-accent px-4 py-2 text-center text-sm font-semibold text-white hover:bg-accent-hover transition-colors">
          Settle up →
        </button>
      )}
    </div>
  );
}
