import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useGroupStore, useUIStore } from "../../lib/store/useStore";
import { useUserStore } from "../../lib/store/useStore";

export default function NewGroupPage() {
  const navigate = useNavigate();
  const { currentUser } = useUserStore();
  const { addGroup } = useGroupStore();
  const addNotification = useUIStore((state) => state.addNotification);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name) {
      addNotification("Please enter a group name", "error");
      return;
    }

    setIsSubmitting(true);

    // Simulate contract deployment
    setTimeout(() => {
      const groupId = `group-${Date.now()}`;
      const newGroup = {
        id: groupId,
        name,
        description,
        creator: currentUser?.address || "0x...",
        members: [
          {
            address: currentUser?.address || "0x...",
            role: "creator" as const,
            joinedAt: new Date(),
            twitterHandle: currentUser?.twitterHandle,
          },
        ],
        createdAt: new Date(),
        currency: "USD" as const,
      };

      addGroup(newGroup);
      addNotification("Group created successfully", "success");
      navigate(`/groups/${groupId}`);
      setIsSubmitting(false);
    }, 500);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-semibold">Create Group</h1>
        <p className="text-text-secondary mt-2">
          Start a new group and invite members
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg bg-surface border border-border p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Group Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md bg-surface-raised border border-border px-3 py-2 text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="Roommates"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md bg-surface-raised border border-border px-3 py-2 text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder="Shared apartment expenses"
            rows={4}
          />
        </div>

        <div className="flex gap-3 justify-end pt-4">
          <button
            type="button"
            onClick={() => navigate("/groups")}
            className="rounded-md bg-border px-4 py-2 font-semibold text-text-primary hover:bg-border-subtle transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? "Creating..." : "Create Group"}
          </button>
        </div>
      </form>
    </div>
  );
}
