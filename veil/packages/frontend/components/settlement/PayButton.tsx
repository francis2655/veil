import React from "react";

export default function PayButton({ amount = 0 }: { amount?: number }) {
  function pay() {
    alert(`Paying $${(amount / 100).toFixed(2)} (mock)`);
  }

  return (
    <button
      onClick={pay}
      className="rounded-lg bg-emerald-600 px-4 py-2 text-white"
    >
      Pay
    </button>
  );
}
