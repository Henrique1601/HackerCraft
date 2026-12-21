import { Navbar } from "@/components/Navbar";
import { TRACKS } from "@/data/tracks";
import Link from "next/link";
import {
  Terminal,
  Zap,
  Crosshair,
  ChevronRight,
  ArrowRight,
  BookOpen,
  Radio
} from "lucide-react";

export default function Home() {
  const trackCount = String(TRACKS.length).padStart(2, "0");

  return (
    <div className="min-h-screen flex flex-col bg-[#07080c] text-slate-100">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-16 pb-14 px-4 sm:px-6 max-w-6xl mx-auto w-full flex flex-col items-center text-center">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[520px] h-[220px] bg-emerald-500/8 blur-[120px] -z-10 rounded-full" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-emerald-400 text-xs font-mono mb-6">
          <span>CYBERSEGURANÇA PRÁTICA 100% NO BROWSER</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl leading-[1.12] text-slate-50">
          Aprenda <span className="text-emerald-400">Pentest</span>, Scripts Ofensivos e Defesa na Prática.
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
          Domine exploração de vulnerabilidades (OWASP), comandos Linux, ferramentas OSINT e
          engenharia reversa em laboratórios interativos com terminal e AI Tutor.
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 font-mono text-sm">
          <Link
            href="/trilhas"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors"
          >
            <Terminal className="h-4 w-4" />
            Explorar Trilhas
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/seguranca"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold transition-colors"
          >
            <BookOpen className="h-4 w-4 text-emerald-400" />
            Docs, Terminal &amp; 14 Vetores
          </Link>
        </div>

        <Link
          href="/desafios"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-emerald-400 transition-colors"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Ou ir direto para os desafios CTF</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>

        {/* Sober Highlights */}
        <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-4xl text-left font-mono">
          <div className="p-4 rounded-xl bg-[#0b0e16] border border-slate-800/80">
            <div className="text-2xl font-bold text-emerald-400">{trackCount}</div>
            <div className="text-xs text-slate-400 mt-1 font-sans">Trilhas de Especialização</div>
          </div>
          <div className="p-4 rounded-xl bg-[#0b0e16] border border-slate-800/80">
            <div className="text-2xl font-bold text-slate-100">21</div>
            <div className="text-xs text-slate-400 mt-1 font-sans">Guias Web, Terminal &amp; Linux</div>
          </div>
          <div className="p-4 rounded-xl bg-[#0b0e16] border border-slate-800/80">
            <div className="text-2xl font-bold text-slate-100">AI</div>
            <div className="text-xs text-slate-400 mt-1 font-sans">Copilot Hacker Tutor</div>
          </div>
          <div className="p-4 rounded-xl bg-[#0b0e16] border border-slate-800/80">
            <div className="text-2xl font-bold text-slate-100">CTF</div>
            <div className="text-xs text-slate-400 mt-1 font-sans">Ranking &amp; Flags Globais</div>
          </div>
        </div>
      </section>

      {/* Tracks Section */}
      <section className="py-14 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-1.5">
              <Crosshair className="h-3.5 w-3.5" />
              Roadmap Ofensivo &amp; Defensivo
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">
              Escolha sua Trilha de Combate
            </h2>
          </div>
          <p className="text-slate-400 text-sm max-w-md">
            Laboratórios isolados com cenários reais de ataque e defesa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TRACKS.map((track, idx) => {
            const isOrphanLast = TRACKS.length % 3 === 1 && idx === TRACKS.length - 1;
            return (
              <Link
                key={track.id}
                href={`/trilhas/${track.slug}`}
                className={`group flex flex-col justify-between p-5 rounded-xl bg-[#0b0e16] border border-slate-800/90 hover:border-emerald-500/50 transition-colors ${
                  isOrphanLast ? "md:col-span-2 lg:col-span-3" : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-400 font-semibold">{track.badge}</span>
                    <span className="text-slate-500">{track.difficulty}</span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">
                      {track.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {track.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-800/70 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">
                    <span className="text-emerald-400 font-semibold">{track.totalXp} XP</span> •{" "}
                    {track.totalModules} módulos
                  </span>
                  <span className="flex items-center gap-1 text-slate-300 group-hover:text-emerald-400 transition-colors">
                    Acessar
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Responsible Disclosure Notice */}
      <section className="py-12 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0b0e16] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
              <Radio className="h-3.5 w-3.5" />
              <span>USO ÉTICO &amp; ENGENHARIA DEFENSIVA</span>
            </div>
            <h3 className="text-xl font-bold text-slate-100">
              Entenda como os invasores operam para construir defesas sólidas
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Técnicas documentadas em pesquisas de segurança ofensiva, CVEs e relatórios de
              ameaças para capacitar você em pentest ético e desenvolvimento seguro.
            </p>
          </div>

          <Link
            href="/seguranca"
            className="shrink-0 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold font-mono text-xs transition-colors"
          >
            Abrir Documentação
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/60 bg-[#06070a] py-6 text-xs text-slate-500 font-mono">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-bold">HACKERCRAFT</span>
            <span>— Practical Cyber Defense &amp; Offensive Engineering</span>
          </div>
          <div>Uso educacional &amp; ético</div>
        </div>
      </footer>
    </div>
  );
}
