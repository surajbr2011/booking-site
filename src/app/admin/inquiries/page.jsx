"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, Phone, Trash2 } from "lucide-react";
import { api } from "@/lib/api";

export default function InquiriesPage() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const load = () => api("admin/messages.php").then((d) => setItems(d.messages)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const act = async (id, action) => {
    if (action === "delete" && !confirm("Delete this message?")) return;
    try {
      const d = await api("admin/messages.php", { body: { id, action } });
      setItems(d.messages);
    } catch (e) {
      setError(e.message);
    }
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!items) return <Loader2 className="animate-spin text-[#1e81b0]" />;
  if (items.length === 0) return <p className="text-gray-500">No enquiries yet.</p>;

  return (
    <div className="space-y-4">
      {items.map((m) => (
        <div key={m.id} className={`bg-white rounded-[24px] border p-6 ${m.is_read ? "border-gray-100" : "border-[#1e81b0]/40 shadow-sm"}`}>
          <div className="flex flex-wrap justify-between gap-3 mb-3">
            <div>
              <p className="font-black text-[#1e293b]">{m.name} {!m.is_read && <span className="ml-2 text-[10px] uppercase bg-[#1e81b0] text-white px-2 py-0.5 rounded-full align-middle">New</span>}</p>
              <p className="text-xs text-gray-500">{m.subject || "Enquiry"} · {m.created_at}</p>
            </div>
            <div className="flex gap-2 text-sm">
              <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 font-semibold"><Mail size={14} /> {m.email}</a>
              {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 font-semibold"><Phone size={14} /> {m.phone}</a>}
            </div>
          </div>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{m.message}</p>
          <div className="flex gap-3 mt-4 text-sm font-bold">
            <button onClick={() => act(m.id, m.is_read ? "unread" : "read")} className="text-[#1e81b0]">Mark {m.is_read ? "unread" : "read"}</button>
            <button onClick={() => act(m.id, "delete")} className="text-red-600 inline-flex items-center gap-1"><Trash2 size={14} /> Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
