import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import { mockGroups, mockExpenses } from "../../lib/store/mockData";
import { ExpenseFeed } from "../../components/expenses/ExpenseCard";
import ExpenseForm from "../../components/expenses/ExpenseForm";
import { useGroupStore, useUIStore } from "../../lib/store/useStore";

export default function GroupExpensesPage() {
  const { id } = useParams();
  const [showForm, setShowForm] = useState(false);
  const { addExpense, expenses } = useGroupStore();
  const addNotification = useUIStore((state) => state.addNotification);

  if (!id) return null;

  const group = mockGroups[id];
  if (!group) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">Group not found</p>
        <Link to="/groups" className="text-accent hover:text-accent-hover">
          Back to groups
        </Link>
      </div>
    );
  }

  const groupExpenses = expenses[id] || mockExpenses[id] || [];

  const handleAddExpense = (expense: any) => {
    addExpense({
      id: `exp-${Date.now()}`,
      groupId: id,
      payer: group.creator,
      ...expense,
      createdAt: new Date(),
      settled: false,
    });
    setShowForm(false);
    addNotification("Expense added", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Expenses</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Add Expense
          </button>
        )}
      </div>

      {showForm && (
        <ExpenseForm
          groupMembers={group.members}
          currentUserAddress={group.creator}
          onSubmit={handleAddExpense}
          onCancel={() => setShowForm(false)}
        />
      )}

      <ExpenseFeed expenses={groupExpenses} />
    </div>
  );
}
