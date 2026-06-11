import { Expense } from "../../lib/store/mockData";
import { ChevronRightIcon, AlertCircleIcon } from "../icons";

interface ExpenseCardProps {
  expense: Expense;
  onTap?: () => void;
  onFlag?: () => void;
}

export function ExpenseCard({ expense, onTap, onFlag }: ExpenseCardProps) {
  const formattedDate = new Date(expense.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  const payerDisplay =
    expense.payer.slice(0, 6) + "..." + expense.payer.slice(-4);

  return (
    <button
      onClick={onTap}
      className="w-full text-left rounded-md bg-surface border border-border p-4 hover:border-accent transition-colors group"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-text-primary">
            {expense.description}
          </h3>
          <p className="text-sm text-text-tertiary">
            {payerDisplay} paid • {formattedDate}
          </p>
        </div>
        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
          {onFlag && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFlag();
              }}
              className="p-2 hover:bg-border rounded-md transition-colors"
              title="Flag dispute"
            >
              <AlertCircleIcon />
            </button>
          )}
          <ChevronRightIcon />
        </div>
      </div>
    </button>
  );
}

interface ExpenseFeedProps {
  expenses: Expense[];
  onExpenseClick?: (expense: Expense) => void;
  onFlag?: (expense: Expense) => void;
}

export function ExpenseFeed({
  expenses,
  onExpenseClick,
  onFlag,
}: ExpenseFeedProps) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-md border border-border-subtle bg-surface-raised p-8 text-center">
        <p className="text-text-tertiary">No expenses yet</p>
        <p className="text-xs text-text-tertiary mt-2">
          Add an expense to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {expenses.map((expense) => (
        <ExpenseCard
          key={expense.id}
          expense={expense}
          onTap={() => onExpenseClick?.(expense)}
          onFlag={() => onFlag?.(expense)}
        />
      ))}
    </div>
  );
}
