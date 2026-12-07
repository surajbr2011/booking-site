"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { inr } from "@/lib/api";

const label = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "2-digit" });

export function AdminCharts({ monthly = [] }) {
  const data = monthly.map((m) => ({ ...m, name: label(m.month) }));
  return (
    <div className="bg-white rounded-[32px] p-6 md:p-8 border border-gray-100 shadow-[0_10px_40px_rgba(0,0,0,0.03)]">
      <h3 className="text-xl font-black text-[#1e293b]">Paid revenue by month</h3>
      <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1 mb-6">Last 12 months, by payment date</p>
      {data.length === 0 ? (
        <p className="text-sm text-gray-500 py-16 text-center">No paid bookings yet.</p>
      ) : (
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} width={56} />
              <Tooltip formatter={(v, n) => (n === "revenue" ? [inr(v), "Revenue"] : [v, "Bookings"])} />
              <Bar dataKey="revenue" fill="#1e81b0" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
