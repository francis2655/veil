import { Link } from "react-router-dom";
import { useGroupStore } from "../../lib/store/useStore";
import { mockGroups } from "../../lib/store/mockData";
import { PlusIcon, ChevronRightIcon } from "../../components/icons";

export default function GroupsPage() {
  const { groups } = useGroupStore();
  const allGroups =
    Object.values(groups).length > 0
      ? Object.values(groups)
      : Object.values(mockGroups);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Groups</h1>
          <p className="text-text-secondary mt-2">
            Manage your active groups and invitations
          </p>
        </div>
        <Link
          to="/groups/new"
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover transition-colors"
        >
          <PlusIcon />
          New Group
        </Link>
      </div>

      <div className="space-y-3">
        {allGroups.map((group) => (
          <Link
            key={group.id}
            to={`/groups/${group.id}`}
            className="flex items-center justify-between rounded-lg bg-surface border border-border p-4 hover:border-accent transition-colors group"
          >
            <div>
              <h3 className="font-semibold">{group.name}</h3>
              <p className="text-sm text-text-secondary">
                {group.members.length} members
              </p>
            </div>
            <ChevronRightIcon />
          </Link>
        ))}
      </div>

      {allGroups.length === 0 && (
        <div className="rounded-lg border border-border-subtle bg-surface-raised p-12 text-center">
          <p className="text-text-secondary mb-4">No groups yet</p>
          <Link
            to="/groups/new"
            className="inline-flex rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Create your first group
          </Link>
        </div>
      )}
    </div>
  );
}
