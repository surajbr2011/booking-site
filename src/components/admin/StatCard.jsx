"use client";

import { cn } from "@/lib/utils";

export function StatCard({ title, value, icon: Icon, hint, tone = "blue" }) {
  const tones = {
    blue: "bg-[#1e81b0]/10 text-[#1e81b0]",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="bg-white p-6 rounded-[28px] border border-gray-100 shadow-[0_10px_40px_rgba(0,0,0,0.03)]">
      <div className={cn("inline-flex p-3.5 rounded-2xl mb-4", tones[tone])}>
        <Icon size={22} />
      </div>
      <p className="text-gray-500 text-[11px] font-black uppercase tracking-widest mb-1">{title}</p>
      <h3 className="text-2xl font-black text-[#1e293b]">{value}</h3>
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </div>
  );
}
