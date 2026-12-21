"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Terminal,
  Shield,
  Award,
  Bot,
  Zap,
  MessageSquare,
  ShieldAlert,
  Search,
  Menu,
  X,
  User,
  BookOpen
} from "lucide-react";
import { useUserProgress } from "@/context/ProgressContext";
import { CommandPalette } from "@/components/CommandPalette";

const NAV_ITEMS = [
  { href: "/trilhas", label: "Trilhas", icon: Shield },
  { href: "/seguranca", label: "Docs & Labs", icon: BookOpen },
  { href: "/malware-lab", label: "Threat Lab", icon: ShieldAlert },
  { href: "/desafios", label: "CTF", icon: Zap },
  { href: "/forum", label: "Fórum", icon: MessageSquare },
  { href: "/ranking", label: "Ranking", icon: Award },
  { href: "/tutor", label: "AI Tutor", icon: Bot }
];

export function Navbar() {
  const pathname = usePathname();
  const { profile } = useUserProgress();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-[#090a0f]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-950/70 border border-emerald-500/30 text-emerald-400 group-hover:border-emerald-400 transition-colors">
              <Terminal className="h-4 w-4" />
            </div>
            <div className="flex items-baseline gap-1 font-bold tracking-tight text-base">
              <span className="text-emerald-400">HACKER</span>
              <span className="text-slate-100">CRAFT</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-slate-800/90 text-emerald-400"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/60"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-400 hover:text-slate-200 transition whitespace-nowrap"
              title="Busca rápida (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden xl:inline">Buscar</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] rounded bg-slate-950 border border-slate-800 text-slate-500">
                Ctrl+K
              </kbd>
            </button>

            <Link
              href="/perfil"
              className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 text-xs font-mono transition whitespace-nowrap"
              title="Ver Meu Perfil & Habilidades"
            >
              <span className="text-emerald-400 font-semibold">LVL {profile.level}</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300">{profile.currentXp} XP</span>
            </Link>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
              aria-label="Abrir menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#090a0f] px-4 py-3 space-y-1 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "bg-slate-800 text-emerald-400"
                      : "text-slate-300 hover:bg-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/perfil"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 mt-2"
            >
              <User className="h-4 w-4" />
              <span>
                Meu Perfil ({profile.handle} • LVL {profile.level})
              </span>
            </Link>
          </div>
        )}
      </header>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
