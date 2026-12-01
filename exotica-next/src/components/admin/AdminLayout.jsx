"use client";

import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  BedDouble,
  MessageSquare,
  LogOut,
  Settings,
  Image as ImageIcon,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useRef, useState } from "react";

const menuGroups = [
  {
    title: "Overview",
    items: [{ icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" }],
  },
  {
    title: "Manage",
    items: [
      { icon: CalendarCheck, label: "Bookings", href: "/admin/bookings" },
      { icon: BedDouble, label: "Rooms", href: "/admin/rooms" },
      { icon: ImageIcon, label: "Gallery", href: "/admin/gallery" },
      { icon: MessageSquare, label: "Inquiries", href: "/admin/enquiries" },
    ],
  },
  {
    title: "System",
    items: [{ icon: Settings, label: "Settings", href: "/admin/settings" }],
  },
];

const allItems = menuGroups.flatMap((g) => g.items);

const isActive = (pathname, href) => pathname === href || pathname?.startsWith(href + "/");

function Sidebar({ pathname, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e81b0] text-sm font-black text-white">
          E
        </div>
        <div className="leading-tight">
          <p className="text-sm font-black tracking-tight text-slate-900">Exotica Agonda</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Admin Console</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {menuGroups.map((group) => (
          <div key={group.title} className="mb-6">
            <p className="mb-2 px-3 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                        active
                          ? "bg-[#1e81b0]/10 text-[#1e81b0]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#1e81b0]" />
                      )}
                      <item.icon
                        size={18}
                        className={cn(active ? "text-[#1e81b0]" : "text-slate-400 group-hover:text-slate-600")}
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-900"
        >
          <ExternalLink size={18} className="text-slate-400" />
          View website
        </Link>
      </div>
    </div>
  );
}

function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const name = user?.fullName || user?.name || "Admin";
  const email = user?.email || "";
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2 hover:bg-slate-50"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1e81b0] text-xs font-black text-white">
          {initials}
        </span>
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-xs font-bold text-slate-900">{name}</span>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {user?.role || "Administrator"}
          </span>
        </span>
        <ChevronDown size={16} className="hidden text-slate-400 md:block" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xl shadow-slate-200/60"
        >
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-slate-900">{name}</p>
            {email && <p className="truncate text-xs text-slate-500">{email}</p>}
          </div>
          <Link
            href="/admin/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
            role="menuitem"
          >
            <Settings size={16} /> Settings
          </Link>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
            role="menuitem"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}

function QuickSearch({ router }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(
    () => (q.trim() ? allItems.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase())) : []),
    [q]
  );

  const go = (href) => {
    setQ("");
    setOpen(false);
    router.push(href);
  };

  return (
    <div className="relative hidden w-full max-w-sm md:block">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => e.key === "Enter" && results[0] && go(results[0].href)}
        placeholder="Jump to… (bookings, rooms, settings)"
        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e81b0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1e81b0]/15"
      />
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 mt-2 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xl shadow-slate-200/60">
          {results.map((r) => (
            <li key={r.href}>
              <button
                onMouseDown={() => go(r.href)}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                <r.icon size={16} className="text-slate-400" /> {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AdminLayout({ children }) {
  const { logout, adminUser } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const current = allItems.find((i) => isActive(pathname, i.href));

  // Close the mobile drawer on route change
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 lg:block">
        <Sidebar pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            <Sidebar pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <div className="min-w-0">
            <p className="hidden text-[10px] font-bold uppercase tracking-widest text-slate-400 sm:block">
              Admin / {current?.label || "Portal"}
            </p>
            <h1 className="truncate text-base font-black text-slate-900 sm:text-lg">
              {current?.label || "Admin Portal"}
            </h1>
          </div>

          <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <QuickSearch router={router} />
            <Link
              href="/admin/enquiries"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Inquiries"
              title="Guest inquiries"
            >
              <Bell size={20} />
            </Link>
            <div className="h-6 w-px bg-slate-200" />
            <ProfileMenu user={adminUser} onLogout={logout} />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
