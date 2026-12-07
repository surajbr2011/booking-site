"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, LogIn, LogOut, BedDouble, IndianRupee, AlertTriangle, MessageSquare, Users, Loader2 } from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";
import { AdminCharts } from "@/components/admin/AdminCharts";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { api, inr, fmtDate } from "@/lib/api";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("admin/dashboard.php").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <Loader2 className="animate-spin text-[#1e81b0]" size={32} />;
  const s = data.stats;

  return (
    <div className="space-y-8">
      {s.needs_attention > 0 && (
        <Link href="/admin/bookings/?status=conflict" className="flex items-center gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
          <AlertTriangle size={20} /> {s.needs_attention} paid booking{s.needs_attention > 1 ? "s" : ""} need action (room clash or amount mismatch). Review now →
        </Link>
      )}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <StatCard title="Upcoming stays" value={s.confirmed_upcoming} icon={CalendarCheck} />
        <StatCard title="Arrivals today" value={s.arrivals_today} icon={LogIn} tone="green" />
        <StatCard title="Departures today" value={s.departures_today} icon={LogOut} tone="amber" />
        <StatCard title="In-house now" value={s.in_house} icon={BedDouble} />
        <StatCard title="Revenue this month" value={inr(s.revenue_this_month)} icon={IndianRupee} tone="green" />
        <StatCard title="Revenue (all time)" value={inr(s.revenue_total)} icon={IndianRupee} />
        <StatCard title="Unread enquiries" value={s.unread_messages} icon={MessageSquare} tone="rose" />
        <StatCard title="Registered guests" value={s.guests_registered} icon={Users} />
      </div>
      <AdminCharts monthly={data.monthly} />
      <div className="bg-white rounded-[32px] p-6 md:p-8 border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-black text-[#1e293b]">Latest bookings</h3>
          <Link href="/admin/bookings/" className="text-sm font-bold text-[#1e81b0]">View all</Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="text-sm text-gray-500">No bookings yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 text-xs uppercase tracking-wider">
                <tr><th className="py-2 pr-4">Ref</th><th className="pr-4">Guest</th><th className="pr-4">Room</th><th className="pr-4">Dates</th><th className="pr-4">Total</th><th>Status</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.recent.map((b) => (
                  <tr key={b.reference}>
                    <td className="py-3 pr-4 font-bold whitespace-nowrap">{b.reference}</td>
                    <td className="pr-4">{b.guest_name}</td>
                    <td className="pr-4">{b.room_name}</td>
                    <td className="pr-4 whitespace-nowrap">{fmtDate(b.check_in)} → {fmtDate(b.check_out)}</td>
                    <td className="pr-4 font-bold">{inr(b.total)}</td>
                    <td><StatusBadge value={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
