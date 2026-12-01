"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2, ShieldCheck, UserRound } from "lucide-react";
import { useGuestAuth } from "@/lib/guest-auth-context";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function safeNext(value) {
  // Only allow redirects to pages on this site
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) return value;
  return "/account";
}

function Field({ label, error, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">{label}</span>
      {children}
      {error && <span className="block text-xs font-semibold text-red-500">{error}</span>}
    </label>
  );
}

const inputClass =
  "w-full h-12 rounded-xl border border-gray-200 bg-white px-4 text-[15px] text-[#1e293b] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1e81b0]/40 focus:border-[#1e81b0] transition";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { guest, isLoading, login, register } = useGuestAuth();

  const [mode, setMode] = useState(searchParams.get("mode") === "register" ? "register" : "login");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Already signed in: go straight on
  useEffect(() => {
    if (!isLoading && guest) router.replace(next);
  }, [isLoading, guest, next, router]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const e = {};
    if (mode === "register" && form.fullName.trim().length < 2) e.fullName = "Please enter your full name";
    if (!EMAIL_RE.test(form.email.trim())) e.email = "Please enter a valid email address";
    if (mode === "register" && !/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())) e.phone = "Please enter a valid phone number";
    if (mode === "login") {
      if (!form.password) e.password = "Please enter your password";
    } else {
      if (form.password.length < 8) e.password = "At least 8 characters";
      else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) e.password = "Use letters and at least one number";
      if (form.confirm !== form.password) e.confirm = "Passwords do not match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;
    setSubmitting(true);
    const result =
      mode === "login"
        ? await login(form.email.trim(), form.password)
        : await register({
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            password: form.password,
          });
    if (result.success) {
      router.replace(next);
    } else {
      setServerError(result.error);
      setSubmitting(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setServerError("");
  };

  return (
    <div className="w-full max-w-[460px] bg-white rounded-[32px] shadow-2xl p-8 md:p-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-2xl bg-[#1e81b0]/10 text-[#1e81b0]">
          <UserRound size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-[#1e293b] leading-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-gray-500">
            {mode === "login" ? "Sign in to see your bookings." : "Book faster and keep track of your stays."}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 bg-gray-100 rounded-xl p-1 mb-6" role="tablist">
        {[
          ["login", "Sign in"],
          ["register", "Create account"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => switchMode(key)}
            className={`h-10 rounded-lg text-sm font-bold transition ${
              mode === key ? "bg-white text-[#1e81b0] shadow-sm" : "text-gray-500 hover:text-[#1e293b]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {serverError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-600"
            role="alert"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {serverError}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {mode === "register" && (
          <Field label="Full name" error={errors.fullName}>
            <input className={inputClass} value={form.fullName} onChange={set("fullName")} autoComplete="name" placeholder="Your name" />
          </Field>
        )}

        <Field label="Email" error={errors.email}>
          <input type="email" className={inputClass} value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" />
        </Field>

        {mode === "register" && (
          <Field label="Phone" error={errors.phone}>
            <input type="tel" className={inputClass} value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+91 98765 43210" />
          </Field>
        )}

        <Field label="Password" error={errors.password}>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className={`${inputClass} pr-12`}
              value={form.password}
              onChange={set("password")}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder={mode === "login" ? "Your password" : "At least 8 characters"}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#1e81b0]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>

        {mode === "register" && (
          <Field label="Confirm password" error={errors.confirm}>
            <input type={showPassword ? "text" : "password"} className={inputClass} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" placeholder="Type it again" />
          </Field>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-xl bg-[#1e81b0] hover:bg-[#176a91] disabled:opacity-70 text-white font-bold text-[15px] transition flex items-center justify-center gap-2"
        >
          {submitting ? <Loader2 className="animate-spin" size={20} /> : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-500">
        {mode === "login" ? "New to The Exotica Agonda? " : "Already have an account? "}
        <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")} className="font-bold text-[#1e81b0] hover:underline">
          {mode === "login" ? "Create an account" : "Sign in"}
        </button>
      </p>

      <div className="mt-6 pt-5 border-t border-gray-100 text-center">
        <Link href="/admin/login" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-[#1e81b0] transition">
          <ShieldCheck size={14} /> Resort staff? Admin login
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 pt-32 pb-16">
      <Image src="/images/resort/pool-cottages-hero.webp" alt="" fill priority className="object-cover" sizes="100vw" />
      <div className="absolute inset-0 bg-black/55" />
      <div className="relative z-10 w-full flex justify-center">
        <Suspense fallback={<Loader2 className="animate-spin text-white" size={32} />}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
