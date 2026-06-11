import React from "react";

type Expense = {
  id: string;
  amount: number;
  description: string;
  payer: string;
};

const mock: Expense[] = [
  { id: "1", amount: 1250, description: "Pizza", payer: "0xabc...123" },
  { id: "2", amount: 800, description: "Taxi", payer: "0xdef...456" },
];

export default function ExpenseFeed() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow">
      <h4 className="text-lg font-semibold text-slate-900">Recent expenses</h4>
      <ul className="mt-4 space-y-3">
        {mock.map((e) => (
          <li key={e.id} className="flex items-center justify-between">
            <div>
              <div className="font-medium text-slate-900">{e.description}</div>
              <div className="text-xs text-slate-500">{e.payer}</div>
            </div>
            <div className="text-sm font-semibold text-slate-900">
              ${(e.amount / 100).toFixed(2)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
