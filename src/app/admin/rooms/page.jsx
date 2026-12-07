"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2, Save } from "lucide-react";
import { rooms as siteRooms } from "@/lib/rooms";
import { api, inr } from "@/lib/api";

function RoomRow({ room, taxPercent, onSaved }) {
  const [form, setForm] = useState({
    rate_per_night: room.rate_per_night,
    units: room.units,
    max_guests: room.max_guests,
    active: room.active,
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const img = siteRooms.find((r) => r.id === room.id)?.img;

  const save = async () => {
    setBusy(true);
    setMsg("");
    try {
      await api("admin/rooms.php", {
        body: { id: room.id, rate_per_night: Number(form.rate_per_night), units: Number(form.units), max_guests: Number(form.max_guests), active: form.active },
      });
      setMsg("Saved");
      onSaved();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };
  const field = "h-11 w-full rounded-xl border border-gray-200 px-3 text-sm";

  return (
    <div className="bg-white rounded-[28px] border border-gray-100 p-6 flex flex-col md:flex-row gap-6">
      {img && (
        <div className="relative w-full md:w-48 h-36 rounded-2xl overflow-hidden shrink-0">
          <Image src={img} alt="" fill sizes="200px" className="object-cover" />
        </div>
      )}
      <div className="flex-1 space-y-4">
        <div className="flex flex-wrap justify-between gap-2">
          <h3 className="text-lg font-black text-[#1e293b]">{room.name}</h3>
          <span className="text-sm text-gray-500">{room.upcoming} upcoming confirmed stay{room.upcoming === 1 ? "" : "s"}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="text-xs font-bold text-gray-500">Rate per night (₹)
            <input type="number" min="0" step="1" className={field} value={form.rate_per_night} onChange={(e) => setForm({ ...form, rate_per_night: e.target.value })} />
          </label>
          <label className="text-xs font-bold text-gray-500">Rooms of this type
            <input type="number" min="0" className={field} value={form.units} onChange={(e) => setForm({ ...form, units: e.target.value })} />
          </label>
          <label className="text-xs font-bold text-gray-500">Max guests
            <input type="number" min="1" max="20" className={field} value={form.max_guests} onChange={(e) => setForm({ ...form, max_guests: e.target.value })} />
          </label>
          <label className="text-xs font-bold text-gray-500 flex flex-col">Online booking
            <span className="h-11 flex items-center gap-2 text-sm text-gray-700 font-semibold">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="w-5 h-5" /> {form.active ? "Open" : "Closed"}
            </span>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={save} disabled={busy} className="inline-flex items-center gap-2 bg-[#1e81b0] text-white font-bold px-5 py-2.5 rounded-xl text-sm">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
          </button>
          {Number(form.rate_per_night) > 0 ? (
            <span className="text-xs text-gray-500">Guest pays {inr(Number(form.rate_per_night) * (1 + taxPercent / 100))} per night incl. {taxPercent}% tax</span>
          ) : (
            <span className="text-xs font-bold text-amber-700">Set a rate to open online booking for this room</span>
          )}
          {msg && <span className="text-sm font-semibold text-gray-700">{msg}</span>}
        </div>
      </div>
    </div>
  );
}

export default function AdminRoomsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = () => api("admin/rooms.php").then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <Loader2 className="animate-spin text-[#1e81b0]" />;
  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-600">Rates are shown to guests only at checkout. Tax is set in <code>api/config.php</code> (currently {data.tax_percent}%).</p>
      {data.rooms.map((r) => <RoomRow key={r.id} room={r} taxPercent={data.tax_percent} onSaved={load} />)}
    </div>
  );
}
