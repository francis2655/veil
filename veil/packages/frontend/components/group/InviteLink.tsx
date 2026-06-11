import React, { useEffect, useState } from "react";

export default function InviteLink() {
  const [link, setLink] = useState("");

  useEffect(() => {
    setLink(`${window.location.origin}/invite/abcd1234`);
  }, []);

  function copy() {
    navigator.clipboard.writeText(link);
    alert("Copied invite link");
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <div className="text-sm text-slate-700">Invite link (expires in 24h)</div>
      <div className="mt-2 flex items-center gap-2">
        <input
          readOnly
          value={link}
          className="flex-1 rounded-md border border-slate-200 px-3 py-2"
        />
        <button
          onClick={copy}
          className="rounded-md bg-slate-900 px-3 py-2 text-white"
        >
          Copy
        </button>
      </div>
    </div>
  );
}
