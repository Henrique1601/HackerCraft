"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useUserProgress } from "@/context/ProgressContext";
import { TRACKS } from "@/data/tracks";
import Link from "next/link";
import { User, Award, Shield, CheckCircle2, RotateCcw, Edit3, Check, Flame, Terminal } from "lucide-react";

export default function PerfilPage() {
  const { profile, updateHandle, resetProgress } = useUserProgress();
  const [editing, setEditing] = useState(false);
  const [handleInput, setHandleInput] = useState(profile.handle);
  const [confirmReset, setConfirmReset] = useState(false);

  const allChallenges = TRACKS.flatMap((t) =>
    t.modules.flatMap((m) => m.challenges)
  );

  const categories = ["Network", "Web", "Scripting", "Malware", "Reversing", "Crypto", "Blue Team"] as const;
  const skillStats = categories.map((cat) => {
    const total = allChallenges.filter((c) => c.category === cat).length;
    const solved = allChallenges.filter(
      (c) => c.category === cat && profile.completedChallenges.includes(c.id)
    ).length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { cat, total, solved, pct };
  });

  const xpPercentage = Math.min(100, Math.round((profile.currentXp / profile.nextLevelXp) * 100));

  const saveNewHandle = (e: React.FormEvent) => {
    e.preventDefault();
    updateHandle(handleInput);
    setEditing(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080c] text-slate-100 cyber-grid">
      <Navbar />

      <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 flex-1 space-y-8">
        {/* Identity Header */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0c0f18]/90 border border-emerald-950/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <div className="h-16 w-16 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <User className="h-8 w-8" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {editing ? (
                  <form onSubmit={saveNewHandle} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={handleInput}
                      onChange={(e) => setHandleInput(e.target.value)}
                      className="px-2.5 py-1 rounded bg-slate-950 border border-emerald-500/60 text-emerald-400 font-mono text-sm outline-none"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="p-1.5 rounded bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </form>
                ) : (
                  <>
                    <h1 className="text-2xl font-extrabold font-mono text-slate-100">
                      {profile.handle}
                    </h1>
                    <button
                      onClick={() => {
                        setHandleInput(profile.handle);
                        setEditing(true);
                      }}
                      className="p-1 text-slate-500 hover:text-emerald-400 transition"
                      title="Editar handle"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-bold">
                  {profile.rank}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
                <span>Nível <strong className="text-slate-200">{profile.level}</strong></span>
                <span>• <strong className="text-emerald-400">{profile.currentXp}</strong> / {profile.nextLevelXp} XP</span>
                <span>• Reputação: <strong className="text-cyan-400">{profile.reputation}</strong></span>
              </div>

              <div className="w-full max-w-sm h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${xpPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2">
            {confirmReset ? (
              <div className="flex items-center gap-2 font-mono text-xs">
                <button
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold"
                >
                  Confirmar Reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 text-slate-300"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-rose-500/40 text-xs font-mono text-slate-400 hover:text-rose-400 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Resetar Progresso
              </button>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
          <div className="p-5 rounded-xl bg-[#0c0f18]/90 border border-slate-800">
            <div className="text-xs text-slate-400">Desafios Concluídos</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              {profile.completedChallenges.length} / {allChallenges.length}
            </div>
          </div>
          <div className="p-5 rounded-xl bg-[#0c0f18]/90 border border-slate-800">
            <div className="text-xs text-slate-400">Flags Capturadas</div>
            <div className="text-2xl font-bold text-cyan-400 mt-1">{profile.solvedFlags}</div>
          </div>
          <div className="p-5 rounded-xl bg-[#0c0f18]/90 border border-slate-800">
            <div className="text-xs text-slate-400">Badges Desbloqueadas</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">{profile.unlockedBadges.length}</div>
          </div>
        </div>

        {/* Skill Matrix & Badges */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0c0f18]/90 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 font-mono font-bold text-slate-200">
              <Terminal className="h-4 w-4 text-emerald-400" />
              <h2>Matriz de Habilidades por Domínio</h2>
            </div>

            <div className="space-y-3">
              {skillStats.map((s) => (
                <div key={s.cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300">{s.cat}</span>
                    <span className="text-slate-400">
                      {s.solved}/{s.total} labs ({s.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0c0f18]/90 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 font-mono font-bold text-slate-200">
              <Award className="h-4 w-4 text-amber-400" />
              <h2>Conquistas & Badges</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.unlockedBadges.map((badge) => (
                <div
                  key={badge}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-950/30 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold"
                >
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  <span>{badge}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="text-xs font-mono text-slate-400">Próximo Objetivo:</div>
              <Link
                href="/desafios"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-xs transition"
              >
                <Shield className="h-3.5 w-3.5" />
                Explorar Desafios Pendentes
              </Link>
            </div>
          </div>
        </div>

        {/* Completed Challenges List */}
        <div className="p-6 rounded-2xl bg-[#0c0f18]/90 border border-slate-800 space-y-4">
          <h2 className="font-mono font-bold text-slate-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Histórico de Flags Capturadas
          </h2>
          {profile.completedChallenges.length === 0 ? (
            <p className="text-xs text-slate-500 font-sans">
              Você ainda não concluiu nenhum laboratório nesta sessão. Abra um desafio em <Link href="/desafios" className="text-emerald-400 underline">/desafios</Link> para começar!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allChallenges
                .filter((c) => profile.completedChallenges.includes(c.id))
                .map((c) => (
                  <Link
                    key={c.id}
                    href={`/lab/${c.slug}`}
                    className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between hover:border-emerald-400 transition"
                  >
                    <div>
                      <div className="text-xs font-mono text-emerald-400 font-bold">{c.category}</div>
                      <div className="text-sm font-bold text-slate-200">{c.title}</div>
                    </div>
                    <span className="text-xs font-mono text-emerald-300 font-bold">+{c.xp} XP</span>
                  </Link>
                ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
