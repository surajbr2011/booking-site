"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { useGuestAuth } from "@/lib/guest-auth-context";

const field = "w-full h-12 rounded-2xl border border-gray-300 bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e81b0]";

function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { login, register } = useGuestAuth();
  const [mode, setMode] = useState(params.get("mode") === "register" ? "register" : "login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const next = (params.get("next") || "/account/").startsWith("/") ? params.get("next") || "/account/" : "/account/";

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form);
      router.push(next);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-[32px] shadow-2xl p-8 md:p-10">
      <div className="flex bg-gray-100 rounded-full p-1 mb-8">
        {["login", "register"].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(""); }}
            className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-colors ${mode === m ? "bg-white shadow text-[#1e81b0]" : "text-gray-500"}`}
          >
            {m === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && (
          <>
            <input className={field} placeholder="Full name" autoComplete="name" required maxLength={120} value={form.name} onChange={set("name")} />
            <input className={field} placeholder="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} />
          </>
        )}
        <input className={field} placeholder="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        <input
          className={field}
          placeholder={mode === "register" ? "Password (min. 8 characters)" : "Password"}
          type="password"
          autoComplete={mode === "register" ? "new-password" : "current-password"}
          required
          minLength={mode === "register" ? 8 : 1}
          value={form.password}
          onChange={set("password")}
        />
        {error && (
          <p role="alert" className="flex gap-2 items-start text-sm text-red-700 bg-red-50 rounded-2xl p-3">
            <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
          </p>
        )}
        <button disabled={busy} className="w-full h-12 rounded-full bg-[#1e81b0] hover:bg-[#15648a] text-white font-bold flex items-center justify-center">
          {busy ? <Loader2 className="animate-spin" size={20} /> : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>
      <p className="text-center text-sm text-gray-600 mt-6">
        Booked without an account? <Link href="/account/" className="font-bold text-[#1e81b0]">Find your booking</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#A0E0EF] pt-32 pb-20 px-4 flex flex-col items-center">
      <h1 className="text-3xl md:text-4xl font-black text-[#1e293b] mb-8 text-center">Welcome to Exotica Agonda</h1>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
