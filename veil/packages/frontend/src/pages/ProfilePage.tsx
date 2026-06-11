import { useUserStore } from "../../lib/store/useStore";
import { TrustBadge } from "../../components/shared/utils";

export default function ProfilePage() {
  const { currentUser } = useUserStore();

  if (!currentUser) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">
          Not connected. Connect your wallet to view profile.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-semibold">Profile</h1>

      <div className="rounded-lg bg-surface border border-border p-6 space-y-4">
        <div>
          <p className="text-sm text-text-tertiary">Wallet Address</p>
          <p className="font-mono text-text-primary text-sm">
            {currentUser.address}
          </p>
        </div>

        {currentUser.twitterHandle && (
          <div>
            <p className="text-sm text-text-tertiary">Twitter</p>
            <p className="text-text-primary">@{currentUser.twitterHandle}</p>
          </div>
        )}

        <div>
          <p className="text-sm text-text-tertiary mb-3">Trust Score</p>
          <div className="flex items-center gap-6">
            <div className="text-4xl font-bold text-positive tabular-nums">
              {currentUser.trustScore}
            </div>
            <TrustBadge score={currentUser.trustScore} />
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-surface border border-border p-6">
        <h3 className="font-semibold mb-4">Settings</h3>
        <button className="w-full text-left px-4 py-2 rounded hover:bg-border transition-colors text-text-primary">
          Privacy Settings
        </button>
        <button className="w-full text-left px-4 py-2 rounded hover:bg-border transition-colors text-negative">
          Disconnect Wallet
        </button>
      </div>
    </div>
  );
}
