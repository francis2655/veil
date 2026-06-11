import React, { useState } from "react";

export default function MemberSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);

  function search() {
    setResults(query ? [`@${query}`, `@${query}_2`] : []);
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <label className="text-sm font-medium text-slate-700">
        Add member by Twitter handle
      </label>
      <div className="mt-2 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 rounded-md border border-slate-200 px-3 py-2"
          placeholder="twitter_handle"
        />
        <button
          onClick={search}
          className="rounded-md bg-slate-900 px-4 py-2 text-white"
        >
          Search
        </button>
      </div>

      <ul className="mt-3 space-y-2">
        {results.map((r) => (
          <li
            key={r}
            className="flex items-center justify-between rounded-md p-2"
          >
            <div className="text-sm text-slate-900">{r}</div>
            <button className="rounded-md bg-indigo-600 px-3 py-1 text-sm text-white">
              Invite
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
