import React from "react";

export default function SettlementCard() {
  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-slate-900">Settlement #42</div>
          <div className="text-xs text-slate-500">3 payments suggested</div>
        </div>
        <div className="text-sm font-semibold text-slate-900">Pending</div>
      </div>
    </div>
  );
}
