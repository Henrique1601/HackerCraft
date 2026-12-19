"use client";

import { useState } from "react";
import { Cpu, Play, CheckCircle2, AlertTriangle, RotateCcw, Binary } from "lucide-react";

interface StackOverflowVisualizerProps {
  onFlagFound?: (flag: string) => void;
  expectedFlag?: string;
}

const TARGET_ADDR = "0x401196";

export function StackOverflowVisualizer({
  onFlagFound,
  expectedFlag = "FLAG{rip_overwritten_jump_to_secret_admin_pwned}"
}: StackOverflowVisualizerProps) {
  const [paddingLen, setPaddingLen] = useState(32);
  const [retAddrInput, setRetAddrInput] = useState("0x401040");
  const [status, setStatus] = useState<"idle" | "normal" | "segfault" | "pwned">("idle");

  const bufferUsed = Math.min(64, paddingLen);
  const rbpOverwritten = paddingLen > 64;
  const rbpBytes = Math.max(0, Math.min(8, paddingLen - 64));
  const reachesRip = paddingLen >= 72;

  const normalizedAddr = retAddrInput.trim().toLowerCase().replace(/^0x0+/, "0x");

  const runExploit = () => {
    if (paddingLen < 64) {
      setStatus("normal");
      return;
    }

    if (paddingLen === 72 && normalizedAddr === TARGET_ADDR) {
      setStatus("pwned");
      if (onFlagFound) {
        onFlagFound(expectedFlag);
      }
      return;
    }

    setStatus("segfault");
  };

  return (
    <div className="flex flex-col rounded-xl border border-purple-950/80 bg-[#090b10] overflow-hidden shadow-2xl font-mono text-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#100e1b] border-b border-purple-950/60">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-purple-400" />
          <span className="font-bold text-slate-200">STACK FRAME & BUFFER OVERFLOW VISUALIZER (x86_64)</span>
        </div>
        <span className="text-[11px] text-purple-400">secret_admin() @ {TARGET_ADDR}</span>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Controls & C Source */}
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-[#0d1018] border border-slate-800 space-y-2">
            <div className="text-[11px] text-slate-400 font-bold">Código Vulnerável (vuln_server.c):</div>
            <pre className="text-[11px] text-emerald-400 overflow-x-auto leading-relaxed">
{`void secret_admin() { // 0x401196
    print_flag();
}

void vuln() {
    char buffer[64];  // 64 bytes na stack
    gets(buffer);     // Sem limite de tamanho!
}`}
            </pre>
          </div>

          <div className="p-4 rounded-lg bg-[#0d1018] border border-purple-900/40 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-slate-300 font-semibold">Padding (&quot;A&quot; * {paddingLen} bytes):</label>
                <span className="text-purple-400 font-bold">{paddingLen} / 80 bytes</span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                value={paddingLen}
                onChange={(e) => setPaddingLen(Number(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>0B</span>
                <span>64B (Buffer)</span>
                <span>72B (Offset RIP)</span>
                <span>80B</span>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Endereço Sobrescrito no RIP (Return Address):
              </label>
              <input
                type="text"
                value={retAddrInput}
                onChange={(e) => setRetAddrInput(e.target.value)}
                placeholder="ex: 0x401196"
                className="w-full px-3 py-2 rounded bg-slate-950 border border-purple-950 focus:border-purple-400 text-purple-300 outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={runExploit}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold transition shadow-[0_0_15px_rgba(168,85,247,0.35)]"
              >
                <Play className="h-3.5 w-3.5" />
                Executar Payload na Pilha
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaddingLen(32);
                  setRetAddrInput("0x401040");
                  setStatus("idle");
                }}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                title="Resetar"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Stack Memory Map */}
        <div className="p-4 rounded-lg bg-[#0d1018] border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-300 font-bold">
              <Binary className="h-4 w-4 text-purple-400" />
              <span>Mapa da Memória Stack (Endereços Crescendo ↓)</span>
            </div>

            {/* Buffer [64 bytes] */}
            <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400">char buffer[64] (0x7fffffffe000)</span>
                <span className="text-emerald-400">{bufferUsed}/64 B</span>
              </div>
              <div className="w-full h-3 rounded bg-slate-900 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${(bufferUsed / 64) * 100}%` }}
                />
              </div>
            </div>

            {/* Saved RBP [8 bytes] */}
            <div className={`p-3 rounded border space-y-1.5 transition ${
              rbpOverwritten ? "bg-amber-950/30 border-amber-500/50" : "bg-slate-950 border-slate-800"
            }`}>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-300">Saved RBP (8 bytes)</span>
                <span className={rbpOverwritten ? "text-amber-400 font-bold" : "text-slate-500"}>
                  {rbpOverwritten ? `OVERWRITTEN (${rbpBytes}/8 B = 0x41...)` : "Intacto"}
                </span>
              </div>
              <div className="w-full h-2.5 rounded bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all"
                  style={{ width: `${(rbpBytes / 8) * 100}%` }}
                />
              </div>
            </div>

            {/* Return Address RIP [8 bytes] */}
            <div className={`p-3 rounded border space-y-1 transition ${
              status === "pwned"
                ? "bg-emerald-950/40 border-emerald-500"
                : reachesRip
                ? "bg-rose-950/30 border-rose-500/60"
                : "bg-slate-950 border-slate-800"
            }`}>
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-300 font-bold">Return Address (RIP)</span>
                <span className="font-bold text-purple-300">
                  {reachesRip ? retAddrInput : "0x401040 (main+42)"}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-sans">
                {reachesRip
                  ? "RIP controlado pelo atacante! Ao retornar da função, a CPU pulará para este endereço."
                  : "Aumente o padding para 72 bytes para alcançar o registrador RIP."}
              </p>
            </div>

            {/* Execution Result */}
            {status === "normal" && (
              <div className="p-3 rounded bg-slate-900 border border-slate-700 text-slate-300 text-xs font-sans">
                Execução normal: o programa retornou para <code>main()</code> sem transbordar o buffer.
              </div>
            )}

            {status === "segfault" && (
              <div className="p-3.5 rounded bg-rose-950/40 border border-rose-500/50 flex items-center gap-2 text-rose-300 text-xs font-sans">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span><strong>SIGSEGV (Segmentation Fault)!</strong> O offset deve ser exatamente <strong>72 bytes</strong> e o RIP deve apontar para <code>{TARGET_ADDR}</code>.</span>
              </div>
            )}

            {status === "pwned" && (
              <div className="p-4 rounded bg-emerald-950/50 border border-emerald-500 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>FLUXO REDIRECIONADO PARA secret_admin()!</span>
                </div>
                <div className="p-2 rounded bg-black/70 border border-emerald-400/40 text-emerald-300 font-bold select-all">
                  FLAG: {expectedFlag}
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-500 font-sans">
            🛡️ Mitigação real: Compilar com <code>-fstack-protector-all</code> (Stack Canary), <code>ASLR</code> e substituir <code>gets()</code> por <code>fgets()</code>.
          </div>
        </div>
      </div>
    </div>
  );
}
