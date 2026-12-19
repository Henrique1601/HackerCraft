"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { TRACKS } from "@/data/tracks";
import { MOCK_FORUM_POSTS } from "@/data/forum";
import { Search, Terminal, Shield, MessageSquare, Zap, Flame, User, Bot, Trophy, X } from "lucide-react";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          onClose();
        }
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const items = useMemo(() => {
    const quickPages = [
      { label: "Threat Lab (Red vs Blue Team)", sub: "Malware Engineering & Defesa", href: "/malware-lab", icon: Flame, tag: "Lab" },
      { label: "Meu Perfil & Habilidades", sub: "XP, Badges e Matriz de Skills", href: "/perfil", icon: User, tag: "Conta" },
      { label: "AI Hacker Tutor", sub: "Mentoria com Google Gemini", href: "/tutor", icon: Bot, tag: "IA" },
      { label: "Leaderboard Global", sub: "Ranking de operadores", href: "/ranking", icon: Trophy, tag: "Ranking" },
    ];

    const tracks = TRACKS.map((t) => ({
      label: t.title,
      sub: t.subtitle,
      href: `/trilhas/${t.slug}`,
      icon: Shield,
      tag: "Trilha",
    }));

    const challenges = TRACKS.flatMap((t) =>
      t.modules.flatMap((m) =>
        m.challenges.map((c) => ({
          label: c.title,
          sub: `${c.category} • ${c.difficulty} • +${c.xp} XP`,
          href: `/lab/${c.slug}`,
          icon: Zap,
          tag: "CTF",
        }))
      )
    );

    const posts = MOCK_FORUM_POSTS.map((p) => ({
      label: p.title,
      sub: `${p.category} • por ${p.author}`,
      href: `/forum/${p.slug}`,
      icon: MessageSquare,
      tag: "Fórum",
    }));

    const all = [...quickPages, ...challenges, ...tracks, ...posts];
    if (!query.trim()) return all.slice(0, 10);

    const q = query.toLowerCase();
    return all
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.sub.toLowerCase().includes(q) ||
          item.tag.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [query]);

  if (!open) return null;

  const navigate = (href: string) => {
    setQuery("");
    onClose();
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#0c0f18] border border-emerald-500/40 shadow-[0_0_50px_rgba(16,185,129,0.2)] overflow-hidden font-mono"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800 bg-[#090b10]">
          <Search className="h-4 w-4 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar trilhas, labs CTF, scripts, tópicos do fórum..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-600 outline-none font-sans"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-500 hover:text-slate-300"
            aria-label="Fechar busca"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-800/50">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-emerald-950/30 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-100 truncate">{item.label}</div>
                    <div className="text-[11px] text-slate-400 font-sans truncate">{item.sub}</div>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400 shrink-0">
                  {item.tag}
                </span>
              </button>
            );
          })}

          {items.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-500 font-sans">
              Nenhum resultado encontrado para &quot;{query}&quot;.
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-[#090b10] border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <Terminal className="h-3 w-3 text-emerald-400" />
            Navegação rápida HackerCraft
          </span>
          <span>ESC para fechar</span>
        </div>
      </div>
    </div>
  );
}
