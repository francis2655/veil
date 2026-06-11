import { Link, useParams, useNavigate } from "react-router-dom";
import { mockGroups, mockExpenses } from "../../lib/store/mockData";

export default function GroupPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  if (!id) return null;

  const group = mockGroups[id];
  if (!group) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">Group not found</p>
        <Link to="/groups" className="text-accent hover:text-accent-hover">
          Back to groups
        </Link>
      </div>
    );
  }

  const expenses = mockExpenses[id] || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{group.name}</h1>
        <p className="text-text-secondary mt-2">{group.description}</p>
      </div>

      <div className="grid gap-4 grid-cols-3">
        <Link
          to={`/groups/${id}/expenses`}
          className="rounded-lg bg-accent bg-opacity-20 text-accent px-4 py-3 text-center text-sm font-semibold hover:bg-opacity-30 transition-colors"
        >
          Expenses
        </Link>
        <Link
          to={`/groups/${id}/members`}
          className="rounded-lg bg-border px-4 py-3 text-center text-sm font-semibold text-text-primary hover:bg-border-subtle transition-colors"
        >
          Members
        </Link>
        <Link
          to={`/groups/${id}/settle`}
          className="rounded-lg bg-border px-4 py-3 text-center text-sm font-semibold text-text-primary hover:bg-border-subtle transition-colors"
        >
          Settlement
        </Link>
      </div>

      <div className="rounded-lg bg-surface border border-border p-6">
        <h3 className="font-semibold mb-4">Group Members</h3>
        <div className="space-y-2">
          {group.members.map((member) => (
            <div
              key={member.address}
              className="flex items-center justify-between text-sm py-2"
            >
              <span className="text-text-secondary font-mono">
                {member.address}
              </span>
              <span className="text-xs text-text-tertiary">{member.role}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg bg-surface border border-border p-6">
        <h3 className="font-semibold mb-4">Recent Activity</h3>
        <p className="text-text-secondary text-sm">
          {expenses.length} expenses recorded
        </p>
      </div>
    </div>
  );
}
