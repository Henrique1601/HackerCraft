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

type FilterMode = "all" | "reel14" | "linux" | SecurityCategory;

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
      if (filter === "linux" && topic.category !== "Linux & Terminal CLI") return false;
      if (
        filter !== "all" &&
        filter !== "reel14" &&
        filter !== "linux" &&
        topic.category !== filter
      ) {
        return false;
      }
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

  const practicalTopics = useMemo(() => SECURITY_TOPICS.filter((t) => Boolean(t.practice)), []);
  const completedPracticalCount = practicalTopics.filter((t) =>
    isChallengeCompleted(t.id)
  ).length;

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
          "HTTP 200 OK (Requisição normal)\nNenhum vetor de ataque detectado neste input. Use um payload rápido ou clique em Ver Dica."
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
    <div className="flex flex-col gap-5">
      {/* Clean Header */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0b0e16] border border-slate-800/90 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
            Documentação &amp; Simulador Prático
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            Segurança Web, Terminal &amp; Linux
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            {SECURITY_TOPICS.length} guias completos com código vulnerável vs. blindado e simulador
            interativo para testar ataques e defesas na prática.
          </p>
        </div>

        {/* Minimal Progress Widget */}
        <div className="p-3.5 rounded-xl bg-[#07090e] border border-slate-800 min-w-[230px] font-mono">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Labs Praticados</span>
            <span className="text-emerald-400 font-bold">
              {completedPracticalCount} / {practicalTopics.length}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${Math.round(
                  (completedPracticalCount / Math.max(1, practicalTopics.length)) * 100
                )}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Single-Row Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#0b0e16] border border-slate-800 p-1 gap-1">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-md text-xs font-mono transition ${
                filter === "all"
                  ? "bg-slate-800 text-emerald-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Todos ({SECURITY_TOPICS.length})
            </button>
            <button
              onClick={() => setFilter("reel14")}
              className={`px-3 py-1 rounded-md text-xs font-mono transition ${
                filter === "reel14"
                  ? "bg-slate-800 text-emerald-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              14 Vetores Web
            </button>
            <button
              onClick={() => setFilter("linux")}
              className={`px-3 py-1 rounded-md text-xs font-mono transition ${
                filter === "linux"
                  ? "bg-slate-800 text-emerald-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Linux &amp; Terminal
            </button>
          </div>

          <select
            aria-label="Filtrar por categoria"
            value={CATEGORIES.includes(filter as SecurityCategory) ? filter : ""}
            onChange={(e) => setFilter((e.target.value as SecurityCategory) || "all")}
            className="px-3 py-1.5 rounded-lg bg-[#0b0e16] border border-slate-800 text-xs font-mono text-slate-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="">Todas as categorias</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="relative min-w-[240px] lg:w-72">
          <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar assunto, OWASP ou comando..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0b0e16] border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Mobile Topic Quick-Picker */}
      <div className="lg:hidden">
        <select
          aria-label="Selecionar tópico de segurança"
          value={selectedTopic.id}
          onChange={(e) => {
            const found = SECURITY_TOPICS.find((t) => t.id === e.target.value);
            if (found) handleSelectTopic(found);
          }}
          className="w-full px-3 py-2.5 rounded-xl bg-[#0b0e16] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
        >
          {filteredTopics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              #{topic.order} — {topic.title}
            </option>
          ))}
        </select>
      </div>

      {/* Main Split View: Compact Docs Sidebar + Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Compact Docs Sidebar (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-1 max-h-[680px] overflow-y-auto pr-1">
          {filteredTopics.map((topic) => {
            const isSelected = topic.id === selectedTopic.id;
            const isDone = isChallengeCompleted(topic.id);

            return (
              <button
                key={topic.id}
                onClick={() => handleSelectTopic(topic)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-start justify-between gap-2.5 ${
                  isSelected
                    ? "bg-emerald-950/25 border-emerald-500/50 text-slate-100"
                    : "bg-transparent border-transparent hover:bg-[#0b0e16] hover:border-slate-800/80 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                    <span className={isSelected ? "text-emerald-400" : "text-slate-500"}>
                      {String(topic.order).padStart(2, "0")}
                    </span>
                    <span className="truncate">{topic.reelLabel ?? topic.category}</span>
                  </div>
                  <div className="text-xs font-medium leading-snug mt-0.5 line-clamp-2 text-inherit">
                    {topic.title}
                  </div>
                </div>
                {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-1" />}
              </button>
            );
          })}
          {filteredTopics.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-500 border border-slate-800 rounded-xl bg-[#0b0e16]">
              Nenhum tópico encontrado para &ldquo;{searchQuery}&rdquo;.
            </div>
          )}
        </aside>

        {/* Right Detail Panel */}
        <section className="lg:col-span-8 rounded-2xl bg-[#0b0e16] border border-slate-800 p-5 sm:p-6 flex flex-col gap-5">
          {/* Sober Topic Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
                <span>{selectedTopic.category}</span>
                <span className="text-slate-700">•</span>
                <span>{selectedTopic.owasp}</span>
                <span className="text-slate-700">•</span>
                <span
                  className={
                    selectedTopic.severity === "Crítica"
                      ? "text-rose-400"
                      : selectedTopic.severity === "Alta"
                      ? "text-amber-400"
                      : "text-slate-300"
                  }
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono hover:border-emerald-500/50 transition"
              >
                Abrir Lab <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {/* Clean Underline Tabs */}
          <div className="flex flex-wrap gap-1 border-b border-slate-800/80">
            {selectedTopic.practice && (
              <button
                onClick={() => setActiveTab("practice")}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold border-b-2 -mb-px transition ${
                  activeTab === "practice"
                    ? "border-emerald-400 text-emerald-400"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                Praticar
              </button>
            )}
            <button
              onClick={() => setActiveTab("code")}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold border-b-2 -mb-px transition ${
                activeTab === "code"
                  ? "border-emerald-400 text-emerald-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Código: Ataque vs Defesa
            </button>
            <button
              onClick={() => setActiveTab("docs")}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold border-b-2 -mb-px transition ${
                activeTab === "docs"
                  ? "border-emerald-400 text-emerald-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Documentação &amp; Checklist
            </button>
          </div>

          {/* TAB 1: PRACTICE SIMULATOR */}
          {activeTab === "practice" && selectedTopic.practice && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-200">
                    {selectedTopic.practice.method}
                  </span>
                  <span>{selectedTopic.practice.endpointOrTarget}</span>
                </div>

                <div className="inline-flex items-center gap-1 bg-[#07090e] p-1 rounded-lg border border-slate-800">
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
                    Vulnerável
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
                    Blindado
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-300">{selectedTopic.practice.instruction}</p>

              {/* Preset Payloads */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono text-slate-500">Exemplos:</span>
                {selectedTopic.practice.presetPayloads.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => handleRunSimulation(preset.value)}
                    className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-300 hover:text-emerald-400 transition"
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  onClick={() => setShowHint((prev) => !prev)}
                  className="ml-auto flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-slate-200 transition"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {showHint ? "Ocultar Dica" : "Ver Dica"}
                </button>
              </div>

              {showHint && (
                <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 text-xs text-slate-300 font-mono">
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
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#07090e] border border-slate-800 text-sm font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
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
                      ? "bg-[#07090e] border-slate-800 text-slate-300"
                      : simResult.mode === "vulnerable"
                      ? "bg-rose-950/25 border-rose-500/40 text-rose-200"
                      : "bg-emerald-950/25 border-emerald-500/40 text-emerald-200"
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
                        ? `VULNERABILIDADE EXPLORADA! (+${selectedTopic.xp} XP)`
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
              <div className="rounded-xl bg-[#07090e] border border-slate-800 p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-400">
                  <ShieldAlert className="h-4 w-4" />
                  COMO ACONTECE (VULNERÁVEL)
                </div>
                <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed p-2.5 rounded bg-black/40">
                  <code>{selectedTopic.howToExploit.vulnerableCode}</code>
                </pre>
              </div>

              <div className="rounded-xl bg-[#07090e] border border-slate-800 p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  COMO EVITAR (BLINDADO)
                </div>
                <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed p-2.5 rounded bg-black/40">
                  <code>{selectedTopic.howToPrevent.secureCode}</code>
                </pre>
              </div>
            </div>
          )}

          {/* TAB 3: DOCUMENTATION & CHECKLIST */}
          {activeTab === "docs" && (
            <div className="flex flex-col gap-4 text-sm">
              <div className="p-4 rounded-xl bg-[#07090e] border border-slate-800">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  O que é &amp; Impacto
                </h3>
                <p className="text-slate-200 leading-relaxed">{selectedTopic.summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#07090e] border border-slate-800">
                  <h3 className="text-xs font-mono font-bold text-rose-400 mb-3 flex items-center gap-1.5">
                    <Flame className="h-4 w-4" />
                    COMO FAZER (PASSO A PASSO)
                  </h3>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-slate-300 leading-relaxed">
                    {selectedTopic.howToExploit.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 rounded-xl bg-[#07090e] border border-slate-800">
                  <h3 className="text-xs font-mono font-bold text-emerald-400 mb-3 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    COMO EVITAR (CHECKLIST)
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
