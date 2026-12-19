import { Navbar } from "@/components/Navbar";
import { SecurityHub } from "@/components/SecurityHub";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documentação & 14 Vetores de Segurança | HackerCraft",
  description:
    "Aprenda na prática os 14 principais vetores de invasão em apps SaaS/Web, como funcionam, como explorar no simulador e como blindar seu código."
};

export default function SegurancaPage() {
  return (
    <div className="min-h-screen bg-[#05070a] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        <SecurityHub />
      </main>

      <footer className="border-t border-slate-900 bg-[#07090e] py-6 text-center text-xs text-slate-500 font-mono">
        HackerCraft Security Docs &amp; Interactive Sandbox • Uso Educacional &amp; Ético
      </footer>
    </div>
  );
}
