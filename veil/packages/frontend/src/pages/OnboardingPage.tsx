import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useUserStore } from "../../lib/store/useStore";
import { LockIcon } from "../../components/icons";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"wallet" | "twitter">("wallet");
  const { setWalletAddress, setTwitterHandle, setCurrentUser } = useUserStore();
  const [walletAddress, setWalletAddressLocal] = useState("");
  const [twitterHandle, setTwitterHandleLocal] = useState("");

  const handleWalletConnect = async () => {
    try {
      const ethereum = (window as any).ethereum;
      if (!ethereum) {
        alert("Please install MetaMask");
        return;
      }

      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });
      const address = accounts[0];
      setWalletAddressLocal(address);
      setWalletAddress(address);
      setStep("twitter");
    } catch (error) {
      console.error(error);
      alert("Failed to connect wallet");
    }
  };

  const handleTwitterLink = () => {
    if (!twitterHandle) {
      alert("Please enter your Twitter handle");
      return;
    }
    setTwitterHandle(twitterHandle);
    setCurrentUser({
      address: walletAddress || "0x...",
      twitterHandle,
      trustScore: 50,
      createdAt: new Date(),
    });
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-lg bg-surface border border-border p-8">
        <div className="flex items-center gap-3 mb-8">
          <LockIcon size={28} className="text-accent" />
          <h1 className="text-3xl font-bold">Veil</h1>
        </div>

        {step === "wallet" ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-2">Welcome to Veil</h2>
              <p className="text-text-secondary text-sm">
                Connect your wallet to create a confidential group and start
                splitting expenses privately.
              </p>
            </div>

            <button
              onClick={handleWalletConnect}
              className="w-full rounded-md bg-accent px-4 py-3 font-semibold text-white hover:bg-accent-hover transition-colors"
            >
              {walletAddress ? "Wallet connected ✓" : "Connect Wallet"}
            </button>

            {walletAddress && (
              <div className="bg-surface-raised rounded-md p-3 border border-border">
                <p className="text-xs text-text-tertiary">Connected:</p>
                <p className="text-sm font-mono text-accent">{walletAddress}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-2">
                Link Your Twitter (Optional)
              </h2>
              <p className="text-text-secondary text-sm">
                Let friends find and invite you using your Twitter handle.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Twitter Handle
              </label>
              <input
                type="text"
                placeholder="@your_handle"
                value={twitterHandle}
                onChange={(e) =>
                  setTwitterHandleLocal(e.target.value.replace(/^@/, ""))
                }
                className="w-full rounded-md bg-surface-raised border border-border px-3 py-2 text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setCurrentUser({
                    address: walletAddress || "0x...",
                    trustScore: 50,
                    createdAt: new Date(),
                  });
                  navigate("/dashboard");
                }}
                className="flex-1 rounded-md bg-border px-4 py-2 font-semibold text-text-primary hover:bg-border-subtle transition-colors"
              >
                Skip
              </button>
              <button
                onClick={handleTwitterLink}
                className="flex-1 rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
