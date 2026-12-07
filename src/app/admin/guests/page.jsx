"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";

export default function GuestsPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("admin/guests.php").then((d) => setRows(d.guests)).catch((e) => setError(e.message));
  }, []);
  if (error) return <p className="text-red-600">{error}</p>;
  if (!rows) return <Loader2 className="animate-spin text-[#1e81b0]" />;
  return (
    <div className="bg-white rounded-[24px] border border-gray-100 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wider">
          <tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Phone</th><th className="p-4">Paid bookings</th><th className="p-4">Joined</th></tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-gray-500">No registered guests yet.</td></tr>}
          {rows.map((g) => (
            <tr key={g.id}>
              <td className="p-4 font-semibold">{g.name}</td>
              <td className="p-4"><a href={`mailto:${g.email}`} className="text-[#1e81b0]">{g.email}</a></td>
              <td className="p-4">{g.phone || "—"}</td>
              <td className="p-4">{g.paid_bookings}</td>
              <td className="p-4 whitespace-nowrap">{String(g.created_at).slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
