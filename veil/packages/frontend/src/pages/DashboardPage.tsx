import { Link, useNavigate } from "react-router-dom";
import { useUserStore } from "../../lib/store/useStore";
import { useGroupStore } from "../../lib/store/useStore";
import { mockGroups, mockExpenses } from "../../lib/store/mockData";
import { PlusIcon, ChevronRightIcon } from "../../components/icons";
import { useEffect } from "react";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { currentUser } = useUserStore();
  const { groups, addGroup } = useGroupStore();

  useEffect(() => {
    if (!currentUser) {
      navigate("/onboarding");
      return;
    }
    // Initialize mock groups
    Object.values(mockGroups).forEach((group) => {
      addGroup(group);
    });
  }, [currentUser, navigate, addGroup]);

  const allGroups =
    Object.values(groups).length > 0
      ? Object.values(groups)
      : Object.values(mockGroups);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="text-text-secondary mt-2">
            {currentUser
              ? `Welcome back, ${currentUser.twitterHandle || currentUser.address.slice(0, 6)}`
              : "Dashboard"}
          </p>
        </div>
        <Link
          to="/groups/new"
          className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover transition-colors"
        >
          <PlusIcon />
          New Group
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allGroups.map((group) => {
          const groupExpenses = mockExpenses[group.id] || [];
          const memberCount = group.members.length;

          return (
            <Link
              key={group.id}
              to={`/groups/${group.id}`}
              className="group rounded-lg bg-surface border border-border p-6 hover:border-accent transition-colors"
            >
              <h3 className="text-lg font-semibold mb-2">{group.name}</h3>
              <p className="text-sm text-text-secondary mb-4">
                {group.description}
              </p>
              <div className="flex items-center justify-between text-sm text-text-tertiary">
                <span>{memberCount} members</span>
                <span>{groupExpenses.length} expenses</span>
                <ChevronRightIcon />
              </div>
            </Link>
          );
        })}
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
