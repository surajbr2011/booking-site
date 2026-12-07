const MAP = {
  confirmed: "bg-green-100 text-green-700",
  pending: "bg-blue-100 text-blue-700",
  cancelled: "bg-gray-200 text-gray-700",
  expired: "bg-gray-100 text-gray-500",
  conflict: "bg-amber-100 text-amber-800",
  paid: "bg-green-50 text-green-700",
  unpaid: "bg-gray-100 text-gray-600",
  refunded: "bg-purple-100 text-purple-700",
  failed: "bg-red-100 text-red-700",
};
const LABEL = { conflict: "needs action" };

export function StatusBadge({ value }) {
  return (
    <span className={`inline-block text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full whitespace-nowrap ${MAP[value] || "bg-gray-100"}`}>
      {LABEL[value] || value}
    </span>
  );
}
