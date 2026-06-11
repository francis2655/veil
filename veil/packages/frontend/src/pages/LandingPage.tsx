import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-bg text-text-primary">
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-5xl sm:text-6xl font-bold mb-6">Veil</h1>
        <p className="text-xl text-text-secondary mb-8">
          Confidential group expense splitting on FHE
        </p>
        <p className="text-lg text-text-tertiary mb-12 max-w-2xl mx-auto">
          Split expenses privately. Every amount is encrypted end-to-end using
          Fully Homomorphic Encryption. Only you can see your own balances.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 mb-20 sm:flex-row">
          <Link
            to="/onboarding"
            className="inline-flex items-center justify-center rounded-md bg-accent px-6 py-3 text-base font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Get started
          </Link>
          <a
            href="https://github.com"
            className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-6 py-3 text-base font-semibold text-text-primary hover:bg-surface-raised transition-colors"
          >
            Learn more
          </a>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-20">
          <div className="rounded-lg bg-surface border border-border p-8">
            <h3 className="text-lg font-semibold mb-3">
              🔐 End-to-End Encrypted
            </h3>
            <p className="text-text-secondary">
              All amounts encrypted with FHE. No validator or third party can
              read your payments.
            </p>
          </div>
          <div className="rounded-lg bg-surface border border-border p-8">
            <h3 className="text-lg font-semibold mb-3">👥 Private Groups</h3>
            <p className="text-text-secondary">
              Create groups and share expenses. Invite members using Twitter
              handles.
            </p>
          </div>
          <div className="rounded-lg bg-surface border border-border p-8">
            <h3 className="text-lg font-semibold mb-3">⭐ Trust Score</h3>
            <p className="text-text-secondary">
              Build reputation from private activity with a public trust score.
            </p>
          </div>
        </div>

        <div className="text-text-tertiary text-sm">
          <p>Built on Zama's FHEVM • Sepolia testnet • No middleware</p>
        </div>
      </div>
    </main>
  );
}
