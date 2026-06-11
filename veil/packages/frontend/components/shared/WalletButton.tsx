import React, { useState, useEffect } from "react";

export default function WalletButton() {
  const [address, setAddress] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ethereum = (window as any).ethereum;
    if (!ethereum) return;

    const selected = ethereum.selectedAddress || ethereum._state?.accounts?.[0];
    if (selected) setAddress(selected);
  }, []);

  async function connectWallet() {
    try {
      const ethereum = (window as any).ethereum;
      if (!ethereum) {
        window.alert("Please install MetaMask or another Ethereum wallet.");
        return;
      }

      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });
      setAddress(accounts[0]);
    } catch (error) {
      console.error("Wallet connect failed", error);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {address ? (
        <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
          {address.slice(0, 6)}...{address.slice(-4)}
        </div>
      ) : (
        <button
          onClick={connectWallet}
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Connect Wallet
        </button>
      )}
    </div>
  );
}
