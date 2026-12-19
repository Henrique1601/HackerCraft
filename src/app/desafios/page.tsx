"use client";

import { useState, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { TRACKS } from "@/data/tracks";
import { useUserProgress } from "@/context/ProgressContext";
import Link from "next/link";
import { Zap, Play, CheckCircle2, Search } from "lucide-react";

export default function DesafiosPage() {
  const { isChallengeCompleted } = useUserProgress();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Todas");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all");

  const allChallenges = useMemo(
    () =>
      TRACKS.flatMap((t) =>
        t.modules.flatMap((m) =>
          m.challenges.map((c) => ({
            ...c,
            trackTitle: t.title,
            trackBadge: t.badge,
          }))
        )
      ),
    []
  );

  const categories = ["Todas", "Network", "Web", "Scripting", "Malware", "Reversing", "Crypto", "Blue Team"];

  const filtered = useMemo(() => {
    return allChallenges.filter((chal) => {
      const done = isChallengeCompleted(chal.id);
      if (statusFilter === "pending" && done) return false;
      if (statusFilter === "completed" && !done) return false;
      if (categoryFilter !== "Todas" && chal.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          chal.title.toLowerCase().includes(q) ||
          chal.description.toLowerCase().includes(q) ||
          chal.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allChallenges, categoryFilter, statusFilter, searchQuery, isChallengeCompleted]);

  const completedCount = allChallenges.filter((c) => isChallengeCompleted(c.id)).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#07080c] text-slate-100 cyber-grid">
      <Navbar />

      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 flex-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-2">
              <Zap className="h-4 w-4" />
              Capture The Flag & Missões Avulsas
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100">
              Laboratórios & Desafios CTF
            </h1>
            <p className="mt-2 text-slate-400 text-sm font-sans">
              Escolha qualquer desafio prático para testar seus conhecimentos e capturar a flag no terminal ou sandbox web.
            </p>
          </div>

          <div className="px-4 py-2 rounded-xl bg-[#0c0f18] border border-slate-800 font-mono text-xs text-slate-300 shrink-0">
            Progresso: <strong className="text-emerald-400">{completedCount}/{allChallenges.length}</strong> concluídos
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por vulnerabilidade, ferramenta ou título..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0c0f18] border border-slate-800 focus:border-cyan-500 text-sm text-slate-200 placeholder:text-slate-600 outline-none font-sans"
              />
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs bg-[#0c0f18] p-1 rounded-xl border border-slate-800">
              {(["all", "pending", "completed"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    statusFilter === st
                      ? "bg-cyan-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {st === "all" ? "Todos" : st === "pending" ? "Pendentes" : "PWNED"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  categoryFilter === cat
                    ? "bg-cyan-950/60 border-cyan-500/60 text-cyan-300 font-bold"
                    : "bg-[#0c0f18] border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((chal) => {
            const done = isChallengeCompleted(chal.id);
            return (
              <div
                key={chal.id}
                className={`p-5 rounded-xl bg-[#0c0f18]/90 border transition flex flex-col justify-between gap-4 ${
                  done
                    ? "border-emerald-500/40 bg-emerald-950/10"
                    : "border-slate-800 hover:border-cyan-500/40"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400 font-bold">
                        {chal.category}
                      </span>
                      <span className="text-[11px] text-slate-500">{chal.difficulty}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {done && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold">
                          <CheckCircle2 className="h-3 w-3" />
                          PWNED
                        </span>
                      )}
                      <span className="text-emerald-400 font-bold">+{chal.xp} XP</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100">{chal.title}</h3>
                  <p className="text-xs text-slate-400 font-sans leading-relaxed line-clamp-2">
                    {chal.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500">{chal.trackBadge}</span>
                  <Link
                    href={`/lab/${chal.slug}`}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold font-mono text-xs transition ${
                      done
                        ? "bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60"
                        : "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                    }`}
                  >
                    <Play className="h-3 w-3" />
                    {done ? "Rejogar Lab" : "Iniciar Desafio"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="p-12 text-center rounded-2xl bg-[#0c0f18] border border-slate-800 text-slate-400 font-mono text-sm">
            Nenhum desafio encontrado com os filtros selecionados.
          </div>
        )}
      </main>
    </div>
  );
}
