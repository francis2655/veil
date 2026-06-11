import TrustBadge from "../shared/TrustBadge";

interface GroupCardProps {
  id: string | number;
  name: string;
}

export default function GroupCard({ id, name }: GroupCardProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow flex items-center justify-between">
      <div>
        <div className="text-lg font-semibold text-slate-900">{name}</div>
        <div className="text-sm text-slate-500">Group ID: {id}</div>
      </div>
      <div className="flex items-center gap-3">
        <TrustBadge score={82} />
      </div>
    </div>
  );
}
