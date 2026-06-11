import React from "react";

export default function CreateSettlement() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow">
      <h4 className="text-lg font-semibold text-slate-900">
        Create Settlement
      </h4>
      <p className="text-sm text-slate-500 mt-2">
        Choose cutoff and generate settlement suggestions.
      </p>
      <div className="mt-4 flex gap-2">
        <button className="rounded-md bg-indigo-600 px-4 py-2 text-white">
          Generate
        </button>
        <button className="rounded-md border px-4 py-2">Preview</button>
      </div>
    </div>
  );
}
