import { useParams, Link } from "react-router-dom";
import { mockGroups } from "../../lib/store/mockData";

export default function GroupMembersPage() {
  const { id } = useParams();

  if (!id) return null;

  const group = mockGroups[id];
  if (!group) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">Group not found</p>
        <Link to="/groups" className="text-accent">
          Back
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">
        Members ({group.members.length})
      </h1>
      <div className="space-y-2">
        {group.members.map((m) => (
          <div
            key={m.address}
            className="rounded-lg bg-surface border border-border p-4 flex justify-between items-center"
          >
            <div>
              <p className="font-medium">{m.twitterHandle || m.address}</p>
              <p className="text-xs font-mono text-text-tertiary">
                {m.address}
              </p>
            </div>
            <span className="text-sm text-text-secondary capitalize">
              {m.role}
            </span>
          </div>
        ))}
      </div>
      <button className="w-full rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover transition-colors">
        Invite
      </button>
    </div>
  );
}
