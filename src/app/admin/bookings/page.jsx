"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { api, inr, fmtDate } from "@/lib/api";

const FILTERS = [
  ["", "All"],
  ["confirmed", "Confirmed"],
  ["pending", "Paying now"],
  ["conflict", "Needs action"],
  ["cancelled", "Cancelled"],
  ["abandoned", "Abandoned"],
];

function Detail({ b, onClose, onChanged }) {
  const [note, setNote] = useState(b.admin_note || "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const act = async (action) => {
    if (action === "cancel" && !confirm(`Cancel booking ${b.reference}? Refunds are made separately in the Razorpay dashboard.`)) return;
    if (action === "refunded" && !confirm("Mark as refunded? Do this only after issuing the refund in Razorpay.")) return;
    setBusy(action);
    setError("");
    try {
      await api("admin/bookings.php", { body: { reference: b.reference, action, note } });
      onChanged();
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };
  const row = (k, v) => (
    <div className="flex justify-between gap-4 py-2 text-sm border-b border-gray-50"><span className="text-gray-500">{k}</span><span className="font-semibold text-right break-all">{v || "—"}</span></div>
  );
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex justify-end" onClick={onClose}>
      <div className="w-full max-w-md bg-white h-full overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-black">{b.reference}</h3>
          <button onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <div className="flex gap-2 mb-4"><StatusBadge value={b.status} /><StatusBadge value={b.payment_status} /></div>
        {row("Guest", b.guest_name)}
        {row("Email", <a href={`mailto:${b.guest_email}`} className="text-[#1e81b0]">{b.guest_email}</a>)}
        {row("Phone", <a href={`tel:${b.guest_phone}`} className="text-[#1e81b0]">{b.guest_phone}</a>)}
        {row("Account", b.registered ? "Registered guest" : "Guest checkout")}
        {row("Room", b.room_name)}
        {row("Check in", fmtDate(b.check_in))}
        {row("Check out", fmtDate(b.check_out))}
        {row("Nights / guests", `${b.nights} / ${b.adults} adult(s), ${b.children} child(ren)`)}
        {row("Rate", inr(b.rate_per_night))}
        {row("Tax", inr(b.tax))}
        {row("Total", inr(b.total))}
        {row("Paid at", b.paid_at)}
        {row("Razorpay payment", b.razorpay_payment_id)}
        {row("Requests", b.special_requests)}
        {row("Booked", b.created_at)}
        <label className="block mt-4 text-sm font-semibold text-gray-600">Internal note</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="w-full mt-1 rounded-xl border border-gray-200 p-3 text-sm" />
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <button disabled={!!busy} onClick={() => act("note")} className="py-2.5 rounded-xl bg-gray-100 font-bold text-sm">Save note</button>
          {b.status !== "confirmed" && b.payment_status === "paid" && (
            <button disabled={!!busy} onClick={() => act("confirm")} className="py-2.5 rounded-xl bg-green-600 text-white font-bold text-sm">Confirm</button>
          )}
          {b.status !== "cancelled" && (
            <button disabled={!!busy} onClick={() => act("cancel")} className="py-2.5 rounded-xl bg-red-50 text-red-700 font-bold text-sm">Cancel booking</button>
          )}
          {b.payment_status === "paid" && (
            <button disabled={!!busy} onClick={() => act("refunded")} className="py-2.5 rounded-xl bg-purple-50 text-purple-700 font-bold text-sm">Mark refunded</button>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-4">Refunds are issued from the Razorpay dashboard (Payments → select payment → Refund). Then mark the booking refunded here.</p>
      </div>
    </div>
  );
}

function BookingsInner() {
  const params = useSearchParams();
  const [status, setStatus] = useState(params.get("status") || "");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);

  const load = useCallback(() => {
    setError("");
    api("admin/bookings.php", { query: { status, q, from, page } })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [status, q, from, page]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.per_page)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(([v, l]) => (
          <button key={v} onClick={() => { setStatus(v); setPage(1); }} className={`px-4 py-2 rounded-full text-sm font-bold ${status === v ? "bg-[#1e81b0] text-white" : "bg-white text-gray-600 border border-gray-200"}`}>{l}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search reference, name, email, phone" className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 bg-white text-sm" />
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          Staying on/after
          <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className="h-11 px-3 rounded-xl border border-gray-200 bg-white" />
        </label>
      </div>
      {error && <p className="text-red-600">{error}</p>}
      {!data ? (
        <Loader2 className="animate-spin text-[#1e81b0]" />
      ) : (
        <div className="bg-white rounded-[24px] border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4">Ref</th><th className="p-4">Guest</th><th className="p-4">Room</th><th className="p-4">Check in</th><th className="p-4">Nights</th><th className="p-4">Total</th><th className="p-4">Status</th><th className="p-4">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.bookings.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-gray-500">No bookings match.</td></tr>
              )}
              {data.bookings.map((b) => (
                <tr key={b.reference} onClick={() => setOpen(b)} className="hover:bg-blue-50/40 cursor-pointer">
                  <td className="p-4 font-bold whitespace-nowrap">{b.reference}</td>
                  <td className="p-4"><div className="font-semibold">{b.guest_name}</div><div className="text-xs text-gray-500">{b.guest_phone}</div></td>
                  <td className="p-4">{b.room_name}</td>
                  <td className="p-4 whitespace-nowrap">{fmtDate(b.check_in)}</td>
                  <td className="p-4">{b.nights}</td>
                  <td className="p-4 font-bold whitespace-nowrap">{inr(b.total)}</td>
                  <td className="p-4"><StatusBadge value={b.status} /></td>
                  <td className="p-4"><StatusBadge value={b.payment_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && pages > 1 && (
        <div className="flex gap-2 items-center justify-end text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-lg bg-white border disabled:opacity-40">Prev</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-lg bg-white border disabled:opacity-40">Next</button>
        </div>
      )}
      {open && <Detail b={open} onClose={() => setOpen(null)} onChanged={load} />}
    </div>
  );
}

export default function BookingsPage() {
  return (
    <Suspense fallback={null}>
      <BookingsInner />
    </Suspense>
  );
}
