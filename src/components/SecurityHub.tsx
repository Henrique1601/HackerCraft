"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Flame,
  Lock,
  Play,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Unlock,
  Lightbulb,
  ArrowUpRight
} from "lucide-react";
import { SECURITY_TOPICS, SecurityCategory, SecurityTopic } from "@/data/securityDocs";
import { useUserProgress } from "@/context/ProgressContext";

type FilterMode = "all" | "reel14" | SecurityCategory;

const CATEGORIES: SecurityCategory[] = [
  "Acesso & Auth",
  "Lógica & Pagamento",
  "Segredos & Código",
  "Injeção & IA",
  "Infra & Reversing",
  "Linux & Terminal CLI"
];

export function SecurityHub() {
  const { isChallengeCompleted, completeChallenge } = useUserProgress();

  const [filter, setFilter] = useState<FilterMode>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(SECURITY_TOPICS[0].id);
  const [activeTab, setActiveTab] = useState<"docs" | "code" | "practice">("practice");

  // Simulator state
  const [simInput, setSimInput] = useState<string>(
    SECURITY_TOPICS[0].practice?.defaultInput ?? ""
  );
  const [simMode, setSimMode] = useState<"vulnerable" | "secure">("vulnerable");
  const [simResult, setSimResult] = useState<{
    matched: boolean;
    output: string;
    mode: "vulnerable" | "secure";
  } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SECURITY_TOPICS.filter((topic) => {
      if (filter === "reel14" && !topic.isReelVector) return false;
      if (filter !== "all" && filter !== "reel14" && topic.category !== filter) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q) ||
        topic.owasp.toLowerCase().includes(q) ||
        (topic.reelLabel?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [filter, searchQuery]);

  const selectedTopic: SecurityTopic =
    SECURITY_TOPICS.find((t) => t.id === selectedId) ?? SECURITY_TOPICS[0];

  const reelTopics = useMemo(() => SECURITY_TOPICS.filter((t) => t.isReelVector), []);
  const completedReelCount = reelTopics.filter((t) => isChallengeCompleted(t.id)).length;

  const handleSelectTopic = (topic: SecurityTopic) => {
    setSelectedId(topic.id);
    setSimInput(topic.practice?.defaultInput ?? "");
    setSimResult(null);
    setShowHint(false);
    if (!topic.practice && activeTab === "practice") {
      setActiveTab("code");
    }
  };

  const handleRunSimulation = (overrideInput?: string) => {
    if (!selectedTopic.practice) return;
    const inputToTest = (overrideInput ?? simInput).trim();
    if (overrideInput !== undefined) {
      setSimInput(overrideInput);
    }

    const regex = new RegExp(selectedTopic.practice.matchPattern, "i");
    const matched = regex.test(inputToTest);

    if (!matched) {
      setSimResult({
        matched: false,
        mode: simMode,
        output:
          "HTTP 200 OK (Requisição normal)\nNenhum comportamento anômalo ou vetor de ataque detectado neste input. Tente usar um payload ofensivo ou veja a Dica."
      });
      return;
    }

    if (simMode === "vulnerable") {
      setSimResult({
        matched: true,
        mode: "vulnerable",
        output: selectedTopic.practice.vulnerableResponse
      });

      const newlyAwarded = completeChallenge(selectedTopic.id, selectedTopic.xp);
      if (newlyAwarded) {
        try {
          confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
        } catch {
          // Fallback silencioso
        }
      }
    } else {
      setSimResult({
        matched: true,
        mode: "secure",
        output: selectedTopic.practice.secureResponse
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[#0c0f18] border border-emerald-950/70 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <BookOpen className="h-3.5 w-3.5" />
            <span>BASE DE CONHECIMENTO &amp; SIMULADOR PRÁTICO (ATAQUE + DEFESA)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100">
            Documentação Completa: 14 Vetores Web, Terminal &amp; Linux
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Entenda como cada vulnerabilidade funciona por dentro, compare o código{" "}
            <span className="text-rose-400 font-semibold">vulnerável</span> com o{" "}
            <span className="text-emerald-400 font-semibold">blindado</span> e teste os ataques ao
            vivo no simulador para ganhar XP.
          </p>
        </div>

        {/* Progress Widget */}
        <div className="p-4 rounded-xl bg-[#080a10] border border-slate-800 min-w-[240px] font-mono">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>14 Vetores Dominados</span>
            <span className="text-emerald-400 font-bold">
              {completedReelCount} / {reelTopics.length}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
              style={{
                width: `${Math.round((completedReelCount / Math.max(1, reelTopics.length)) * 100)}%`
              }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Execute o ataque no Modo Vulnerável para validar cada vetor.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("reel14")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition border ${
              filter === "reel14"
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                : "bg-[#0c0f18] border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            🔥 14 Vetores SaaS/Web
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition border ${
              filter === "all"
                ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                : "bg-[#0c0f18] border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            Todos ({SECURITY_TOPICS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition border ${
                filter === cat
                  ? "bg-slate-800 border-slate-600 text-slate-100"
                  : "bg-[#0c0f18] border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar assunto, OWASP ou vetor..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#0c0f18] border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Main Split View: Topic List + Interactive Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar List */}
        <aside className="lg:col-span-4 flex flex-col gap-2 max-h-[720px] overflow-y-auto pr-1">
          {filteredTopics.map((topic) => {
            const isSelected = topic.id === selectedTopic.id;
            const isDone = isChallengeCompleted(topic.id);

            return (
              <button
                key={topic.id}
                onClick={() => handleSelectTopic(topic)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  isSelected
                    ? "bg-emerald-950/30 border-emerald-500/70 shadow-[0_0_20px_rgba(16,185,129,0.12)]"
                    : "bg-[#0c0f18] border-slate-800/80 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-800">
                    {topic.reelLabel ?? `#${topic.order} • ${topic.category}`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {topic.xp > 0 && (
                      <span className="text-[10px] font-mono text-amber-400">+{topic.xp} XP</span>
                    )}
                    {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                  </div>
                </div>
                <div className="text-sm font-semibold text-slate-100 leading-snug">
                  {topic.title}
                </div>
                <div className="text-[11px] text-slate-500 font-mono mt-1">{topic.owasp}</div>
              </button>
            );
          })}
          {filteredTopics.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-500 border border-slate-800 rounded-xl bg-[#0c0f18]">
              Nenhum tópico encontrado para &ldquo;{searchQuery}&rdquo;.
            </div>
          )}
        </aside>

        {/* Right Detail Panel */}
        <section className="lg:col-span-8 rounded-2xl bg-[#0c0f18] border border-slate-800 p-5 sm:p-6 flex flex-col gap-5">
          {/* Topic Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
                  {selectedTopic.category}
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
                  {selectedTopic.owasp}
                </span>
                <span
                  className={`px-2 py-0.5 rounded border ${
                    selectedTopic.severity === "Crítica"
                      ? "bg-rose-950/60 border-rose-500/40 text-rose-300"
                      : selectedTopic.severity === "Alta"
                      ? "bg-amber-950/60 border-amber-500/40 text-amber-300"
                      : "bg-slate-900 border-slate-700 text-slate-300"
                  }`}
                >
                  Severidade {selectedTopic.severity}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
                {selectedTopic.title}
              </h2>
            </div>

            {selectedTopic.relatedLabHref && (
              <Link
                href={selectedTopic.relatedLabHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs font-mono hover:bg-emerald-500/20 transition"
              >
                Abrir Lab Completo <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
            {selectedTopic.practice && (
              <button
                onClick={() => setActiveTab("practice")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition ${
                  activeTab === "practice"
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                Praticar Agora (Simulador)
              </button>
            )}
            <button
              onClick={() => setActiveTab("code")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition ${
                activeTab === "code"
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Como Fazer vs Como Evitar (Código)
            </button>
            <button
              onClick={() => setActiveTab("docs")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition ${
                activeTab === "docs"
                  ? "bg-purple-500 text-white"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Documentação &amp; Checklist
            </button>
          </div>

          {/* TAB 1: PRACTICE SIMULATOR */}
          {activeTab === "practice" && selectedTopic.practice && (
            <div className="flex flex-col gap-4">
              {/* Mode Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#07090e] border border-slate-800">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
                    {selectedTopic.practice.method}
                  </span>
                  <span>{selectedTopic.practice.endpointOrTarget}</span>
                </div>

                <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => {
                      setSimMode("vulnerable");
                      setSimResult(null);
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition ${
                      simMode === "vulnerable"
                        ? "bg-rose-600 text-white font-semibold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Unlock className="h-3 w-3" />
                    Alvo Vulnerável
                  </button>
                  <button
                    onClick={() => {
                      setSimMode("secure");
                      setSimResult(null);
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition ${
                      simMode === "secure"
                        ? "bg-emerald-600 text-white font-semibold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Lock className="h-3 w-3" />
                    Alvo Blindado
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-300">{selectedTopic.practice.instruction}</p>

              {/* Preset Payloads */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono text-slate-500">Payloads rápidos:</span>
                {selectedTopic.practice.presetPayloads.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => handleRunSimulation(preset.value)}
                    className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-amber-300 transition"
                  >
                    ⚡ {preset.label}
                  </button>
                ))}
                <button
                  onClick={() => setShowHint((prev) => !prev)}
                  className="ml-auto flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-amber-300 transition"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {showHint ? "Ocultar Dica" : "Ver Dica"}
                </button>
              </div>

              {showHint && (
                <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 font-mono">
                  💡 {selectedTopic.practice.hint}
                </div>
              )}

              {/* Input + Run */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={simInput}
                  onChange={(e) => setSimInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRunSimulation();
                  }}
                  placeholder={selectedTopic.practice.placeholder}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#06080d] border border-slate-700 text-sm font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => handleRunSimulation()}
                  className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition ${
                    simMode === "vulnerable"
                      ? "bg-rose-600 hover:bg-rose-500 text-white"
                      : "bg-emerald-600 hover:bg-emerald-500 text-white"
                  }`}
                >
                  <Play className="h-3.5 w-3.5" />
                  {simMode === "vulnerable" ? "Testar Ataque" : "Testar Defesa"}
                </button>
              </div>

              {/* Response Output */}
              {simResult && (
                <div
                  className={`p-4 rounded-xl border font-mono text-xs whitespace-pre-wrap leading-relaxed ${
                    !simResult.matched
                      ? "bg-slate-950 border-slate-800 text-slate-300"
                      : simResult.mode === "vulnerable"
                      ? "bg-rose-950/30 border-rose-500/50 text-rose-200"
                      : "bg-emerald-950/30 border-emerald-500/50 text-emerald-200"
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold mb-2">
                    {!simResult.matched ? (
                      <Shield className="h-4 w-4 text-slate-400" />
                    ) : simResult.mode === "vulnerable" ? (
                      <Flame className="h-4 w-4 text-rose-400" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    )}
                    <span>
                      {!simResult.matched
                        ? "Resposta Padrão do Servidor"
                        : simResult.mode === "vulnerable"
                        ? `VULNERABILIDADE EXPLORADA! (+${selectedTopic.xp} XP registrados)`
                        : "ATAQUE BLOQUEADO PELA DEFESA!"}
                    </span>
                  </div>
                  {simResult.output}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CODE COMPARISON */}
          {activeTab === "code" && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#07090e] border border-rose-500/30 p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-400">
                  <ShieldAlert className="h-4 w-4" />
                  COMO ACONTECE (CÓDIGO VULNERÁVEL)
                </div>
                <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed p-2 rounded bg-black/40">
                  <code>{selectedTopic.howToExploit.vulnerableCode}</code>
                </pre>
              </div>

              <div className="rounded-xl bg-[#07090e] border border-emerald-500/30 p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  COMO EVITAR (CÓDIGO BLINDADO)
                </div>
                <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed p-2 rounded bg-black/40">
                  <code>{selectedTopic.howToPrevent.secureCode}</code>
                </pre>
              </div>
            </div>
          )}

          {/* TAB 3: DOCUMENTATION & CHECKLIST */}
          {activeTab === "docs" && (
            <div className="flex flex-col gap-5 text-sm">
              <div className="p-4 rounded-xl bg-[#07090e] border border-slate-800">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                  O que é &amp; Impacto
                </h3>
                <p className="text-slate-200 leading-relaxed">{selectedTopic.summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-rose-950/15 border border-rose-500/30">
                  <h3 className="text-xs font-mono font-bold text-rose-400 mb-3 flex items-center gap-1.5">
                    <Flame className="h-4 w-4" />
                    COMO FAZER (PASSO A PASSO DO ATAQUE)
                  </h3>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-slate-300 leading-relaxed">
                    {selectedTopic.howToExploit.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 rounded-xl bg-emerald-950/15 border border-emerald-500/30">
                  <h3 className="text-xs font-mono font-bold text-emerald-400 mb-3 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    COMO EVITAR (CHECKLIST DE DEFESA)
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                    {selectedTopic.howToPrevent.checklist.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
