import React, { useState } from "react";
import { GroupMember } from "../../lib/store/mockData";
import { CheckIcon } from "../icons";
import { useUIStore } from "../../lib/store/useStore";

interface ExpenseFormProps {
  groupMembers: GroupMember[];
  currentUserAddress: string;
  onSubmit: (expense: {
    description: string;
    amountCents: number;
    participants: string[];
  }) => void;
  onCancel?: () => void;
}

export default function ExpenseForm({
  groupMembers,
  currentUserAddress,
  onSubmit,
  onCancel,
}: ExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(
    new Set(groupMembers.map((m) => m.address)),
  );
  const [isEncrypted, setIsEncrypted] = useState(false);
  const addNotification = useUIStore((state) => state.addNotification);

  const toggleParticipant = (address: string) => {
    const newSet = new Set(selectedParticipants);
    if (newSet.has(address)) {
      newSet.delete(address);
    } else {
      newSet.add(address);
    }
    setSelectedParticipants(newSet);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !description || selectedParticipants.size === 0) {
      addNotification("Please fill in all fields", "error");
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum <= 0) {
      addNotification("Amount must be greater than 0", "error");
      return;
    }

    // Simulate FHE encryption
    setIsEncrypted(true);
    setTimeout(() => {
      onSubmit({
        description,
        amountCents: Math.round(amountNum * 100),
        participants: Array.from(selectedParticipants),
      });
      setAmount("");
      setDescription("");
      setSelectedParticipants(new Set(groupMembers.map((m) => m.address)));
      setIsEncrypted(false);
      addNotification("Expense added", "success");
    }, 500);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg bg-surface border border-border p-6"
    >
      <div>
        <label className="mb-2 block text-sm font-medium text-text-primary">
          Amount (USD)
        </label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full rounded-md bg-surface-raised border border-border px-3 py-2 text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="e.g. 12.50"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-text-primary">
          Description
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-md bg-surface-raised border border-border px-3 py-2 text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="Lunch with friends"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-text-primary">
          Split between
        </label>
        <div className="space-y-2">
          {groupMembers.map((member) => (
            <label
              key={member.address}
              className="flex items-center gap-3 rounded-md bg-surface-raised p-3 cursor-pointer hover:border-accent transition-colors border border-border"
            >
              <input
                type="checkbox"
                checked={selectedParticipants.has(member.address)}
                onChange={() => toggleParticipant(member.address)}
                className="hidden"
              />
              <div
                className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-colors ${
                  selectedParticipants.has(member.address)
                    ? "bg-accent border-accent"
                    : "border-border"
                }`}
              >
                {selectedParticipants.has(member.address) && <CheckIcon />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-text-primary">
                  {member.address === currentUserAddress
                    ? "You"
                    : member.twitterHandle || member.address}
                </p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md bg-border px-4 py-2 text-sm font-semibold text-text-primary hover:bg-border-subtle transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isEncrypted}
          className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50 transition-colors"
        >
          {isEncrypted ? "Encrypting..." : "Add Expense"}
        </button>
      </div>
    </form>
  );
}
