import React from "react";

export default function LockIcon({ locked = true }: { locked?: boolean }) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
      {locked ? "🔒 Locked" : "🔓 Revealed"}
    </span>
  );
}
