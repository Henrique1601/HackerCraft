"use client";

import { useState } from "react";
import { Globe, Play, CheckCircle2, AlertTriangle, Cookie, ShieldAlert, Code2 } from "lucide-react";

interface XssPlaygroundSandboxProps {
  onFlagFound?: (flag: string) => void;
  expectedFlag?: string;
}

export function XssPlaygroundSandbox({
  onFlagFound,
  expectedFlag = "FLAG{xss_dom_cookie_exfiltrated_2026}"
}: XssPlaygroundSandboxProps) {
  const [mode, setMode] = useState<"reflected" | "waf_bypass">("reflected");
  const [payload, setPayload] = useState('<img src=x onerror="alert(document.cookie)">');
  const [renderedMessage, setRenderedMessage] = useState<string>("");
  const [xssTriggered, setXssTriggered] = useState(false);
  const [wafBlocked, setWafBlocked] = useState(false);
  const [stolenCookie, setStolenCookie] = useState<string | null>(null);

  const simulateSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = payload.trim();
    const lower = raw.toLowerCase();

    setWafBlocked(false);
    setXssTriggered(false);
    setStolenCookie(null);

    if (mode === "waf_bypass" && lower.includes("<script")) {
      setWafBlocked(true);
      setRenderedMessage("[WAF BLOCK 403] Tag <script> detectada e bloqueada pelo filtro!");
      return;
    }

    setRenderedMessage(raw);

    // Heurística segura de detecção de XSS sem usar eval/dangerouslySetInnerHTML
    const hasVector =
      (mode === "reflected" && (lower.includes("<script") || lower.includes("onerror=") || lower.includes("onload=") || lower.includes("javascript:"))) ||
      (mode === "waf_bypass" && (lower.includes("onerror=") || lower.includes("onload=") || lower.includes("onfocus=") || lower.includes("<svg")));

    const readsCookieOrAlert =
      lower.includes("document.cookie") || lower.includes("alert(") || lower.includes("fetch(");

    if (hasVector && readsCookieOrAlert) {
      setXssTriggered(true);
      const fakeCookie = `session_admin=${expectedFlag}; HttpOnly=false`;
      setStolenCookie(fakeCookie);
      if (onFlagFound) {
        onFlagFound(expectedFlag);
      }
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-cyan-950/80 bg-[#090b10] overflow-hidden shadow-2xl font-mono text-sm">
      {/* Browser Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0e121a] border-b border-cyan-950/60">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-rose-500/80" />
          <div className="h-3 w-3 rounded-full bg-amber-500/80" />
          <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
          <div className="ml-2 px-3 py-1 rounded-md bg-slate-900 border border-cyan-950/80 text-xs text-cyan-400 flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            <span>http://forum-interno.corp/search?q=...</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => setMode("reflected")}
            className={`px-2.5 py-1 rounded border transition ${
              mode === "reflected"
                ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold"
                : "bg-slate-900 border-slate-800 text-slate-400"
            }`}
          >
            Nível 1: Reflected
          </button>
          <button
            type="button"
            onClick={() => setMode("waf_bypass")}
            className={`px-2.5 py-1 rounded border transition ${
              mode === "waf_bypass"
                ? "bg-amber-500/20 border-amber-400 text-amber-300 font-bold"
                : "bg-slate-900 border-slate-800 text-slate-400"
            }`}
          >
            Nível 2: WAF Bypass
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Injection Form */}
        <div className="p-5 rounded-lg bg-[#0e131f] border border-cyan-900/40 space-y-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-200">Campo de Busca Vulnerável</h3>
          </div>
          <p className="text-xs text-slate-400 font-sans leading-relaxed">
            {mode === "reflected"
              ? "O servidor reflete o parâmetro `q` diretamente no HTML sem HTML-encoding. Execute JavaScript para ler `document.cookie`."
              : "O WAF bloqueia `<script>`. Use event handlers em tags como `<img>` ou `<svg>` (ex: `onerror` / `onload`) para contornar o filtro."}
          </p>

          <form onSubmit={simulateSearch} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Payload XSS (?q=):
              </label>
              <textarea
                rows={3}
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                className="w-full px-3 py-2 rounded bg-slate-950 border border-cyan-950 focus:border-cyan-400 text-cyan-300 outline-none font-mono text-xs resize-none"
                placeholder='<svg onload="alert(document.cookie)">'
              />
            </div>

            <div className="flex flex-wrap gap-2 text-[10px]">
              <button
                type="button"
                onClick={() => setPayload('<script>alert(document.cookie)</script>')}
                className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-300"
              >
                Teste Clássico &lt;script&gt;
              </button>
              <button
                type="button"
                onClick={() => setPayload('<img src=x onerror="alert(document.cookie)">')}
                className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-300"
              >
                Bypass &lt;img onerror&gt;
              </button>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shadow-[0_0_15px_rgba(6,182,212,0.3)]"
            >
              <Play className="h-3.5 w-3.5" />
              Executar Requisição
            </button>
          </form>
        </div>

        {/* DOM & Cookie Exfiltration Output */}
        <div className="p-5 rounded-lg bg-[#0e131f] border border-cyan-900/40 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-400" />
              <h4 className="text-xs font-bold text-slate-300">DOM Renderizado no Navegador da Vítima:</h4>
            </div>

            <div className="p-3 rounded bg-slate-950 border border-slate-800 text-xs text-slate-300 break-all">
              <span className="text-slate-500">Resultados para: </span>
              <span className={wafBlocked ? "text-rose-400 font-bold" : "text-cyan-300"}>
                {renderedMessage || "<aguardando envio>"}
              </span>
            </div>

            {wafBlocked && (
              <div className="p-3.5 rounded-lg bg-rose-950/40 border border-rose-500/50 flex items-center gap-2 text-rose-300 text-xs font-sans">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>WAF interceptou a tag <code>&lt;script&gt;</code>! Tente vetores alternativos como <code>&lt;svg onload=...&gt;</code> ou <code>&lt;img onerror=...&gt;</code>.</span>
              </div>
            )}

            {xssTriggered && stolenCookie && (
              <div className="p-4 rounded-lg bg-emerald-950/40 border border-emerald-500/50 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>XSS DISPARADO! SESSÃO CAPTURADA</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-black/60 border border-emerald-500/30 text-[11px] text-amber-300 break-all">
                  <Cookie className="h-3.5 w-3.5 shrink-0" />
                  <span>{stolenCookie}</span>
                </div>
                <div className="p-2 rounded bg-black/70 border border-emerald-400/40 text-emerald-300 font-bold text-xs select-all">
                  FLAG: {expectedFlag}
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-500 font-sans">
            🛡️ Mitigação real: Escape contextual (HTML Entity Encoding), Content-Security-Policy (CSP) estrita e flag <code>HttpOnly</code> em cookies sensíveis.
          </div>
        </div>
      </div>
    </div>
  );
}
