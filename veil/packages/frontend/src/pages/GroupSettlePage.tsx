import { useParams, Link } from "react-router-dom";
import {
  mockGroups,
  mockExpenses,
  getSettlementDebts,
  formatCents,
} from "../../lib/store/mockData";

export default function GroupSettlePage() {
  const { id } = useParams();

  if (!id) return null;

  const group = mockGroups[id];
  if (!group) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">Group not found</p>
        <Link to="/groups" className="text-accent">
          Back
        </Link>
      </div>
    );
  }

  const expenses = mockExpenses[id] || [];
  const debts = getSettlementDebts(id, expenses);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Settlement</h1>
      <div className="rounded-lg bg-surface border border-border p-6 space-y-3">
        <h3 className="font-semibold">Balances</h3>
        {Object.entries(debts).map(([addr, balance]) => (
          <div key={addr} className="flex justify-between text-sm">
            <span className="font-mono">
              {addr.slice(0, 6)}...{addr.slice(-4)}
            </span>
            <span
              className={
                balance > 0
                  ? "text-positive"
                  : balance < 0
                    ? "text-negative"
                    : ""
              }
            >
              {formatCents(balance)}
            </span>
          </div>
        ))}
      </div>
      <button className="w-full rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover transition-colors">
        Create Settlement
      </button>
    </div>
  );
}
