"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function SettingsPage() {
  const { admin } = useAuth();
  const [form, setForm] = useState({ current_password: "", new_password: "", confirm: "" });
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.new_password !== form.confirm) return setMsg({ text: "New passwords do not match", ok: false });
    setBusy(true);
    setMsg({ text: "", ok: false });
    try {
      await api("admin/password.php", { body: { current_password: form.current_password, new_password: form.new_password } });
      setForm({ current_password: "", new_password: "", confirm: "" });
      setMsg({ text: "Password changed.", ok: true });
    } catch (err) {
      setMsg({ text: err.message, ok: false });
    } finally {
      setBusy(false);
    }
  };
  const field = "h-11 w-full rounded-xl border border-gray-200 px-3 text-sm";

  return (
    <div className="max-w-xl space-y-6">
      <div className="bg-white rounded-[28px] border border-gray-100 p-6">
        <h3 className="font-black text-lg mb-1">Signed in as</h3>
        <p className="text-sm text-gray-600">{admin?.name} · {admin?.email}</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-[28px] border border-gray-100 p-6 space-y-4">
        <h3 className="font-black text-lg">Change password</h3>
        <input type="password" placeholder="Current password" autoComplete="current-password" required className={field} value={form.current_password} onChange={(e) => setForm({ ...form, current_password: e.target.value })} />
        <input type="password" placeholder="New password (min. 10 characters)" autoComplete="new-password" minLength={10} required className={field} value={form.new_password} onChange={(e) => setForm({ ...form, new_password: e.target.value })} />
        <input type="password" placeholder="Repeat new password" autoComplete="new-password" required className={field} value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        {msg.text && <p className={`text-sm ${msg.ok ? "text-green-700" : "text-red-600"}`}>{msg.text}</p>}
        <button disabled={busy} className="bg-[#1e81b0] text-white font-bold px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2">
          {busy && <Loader2 size={16} className="animate-spin" />} Update password
        </button>
      </form>
      <div className="bg-white rounded-[28px] border border-gray-100 p-6 text-sm text-gray-600 space-y-2">
        <h3 className="font-black text-lg text-[#1e293b]">Payments &amp; tax</h3>
        <p>Razorpay keys, the webhook secret, tax % and notification email are set in <code>public_html/api/config.php</code> on Hostinger.</p>
      </div>
    </div>
  );
}
