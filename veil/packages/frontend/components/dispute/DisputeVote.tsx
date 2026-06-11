"use client";

/**
 * Dispute Vote Component
 * Encrypted vote UI
 */
export function DisputeVote() {
  return (
    <div className="space-y-2">
      <button className="px-4 py-2 bg-success text-white rounded w-full">
        Approve
      </button>
      <button className="px-4 py-2 bg-danger text-white rounded w-full">
        Reject
      </button>
    </div>
  );
}
