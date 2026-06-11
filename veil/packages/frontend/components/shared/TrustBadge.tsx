import React from "react";

export default function TrustBadge({ score = 72 }: { score?: number }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
      <span>⭐</span>
      <span>{score}</span>
    </div>
  );
}
