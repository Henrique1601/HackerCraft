"use client";

import { useState, useEffect, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { MOCK_FORUM_POSTS, ForumPost } from "@/data/forum";
import { useUserProgress } from "@/context/ProgressContext";
import Link from "next/link";
import { 
  Users, MessageSquare, ThumbsUp, ShieldCheck, 
  Search, PlusCircle, X 
} from "lucide-react";

const FORUM_STORAGE_KEY = "hackercraft_forum_custom_posts_v1";
const UPVOTES_STORAGE_KEY = "hackercraft_forum_upvotes_v1";

export default function ForumPage() {
  const { profile } = useUserProgress();
  const [customPosts, setCustomPosts] = useState<ForumPost[]>([]);
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ForumPost["category"]>("Red Team Scripts");
  const [tagsInput, setTagsInput] = useState("Python, Pentest");
  const [content, setContent] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FORUM_STORAGE_KEY);
      if (saved) setCustomPosts(JSON.parse(saved));
      const savedVotes = localStorage.getItem(UPVOTES_STORAGE_KEY);
      if (savedVotes) setUpvotedIds(JSON.parse(savedVotes));
    } catch {
      // ignore storage errors
    }
  }, []);

  const allPosts = useMemo(() => [...customPosts, ...MOCK_FORUM_POSTS], [customPosts]);

  const categories = ["Todas", "Bypass AV/EDR", "Red Team Scripts", "Writeups CTF", "Exploits", "Malware Analysis"];

  const filteredPosts = useMemo(() => {
    return allPosts.filter((post) => {
      if (selectedCategory !== "Todas" && post.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          post.title.toLowerCase().includes(q) ||
          post.tags.some((t) => t.toLowerCase().includes(q)) ||
          post.author.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allPosts, selectedCategory, searchQuery]);

  const toggleUpvote = (e: React.MouseEvent, postId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const next = upvotedIds.includes(postId)
      ? upvotedIds.filter((id) => id !== postId)
      : [...upvotedIds, postId];
    setUpvotedIds(next);
    try {
      localStorage.setItem(UPVOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const slug = `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

    const newPost: ForumPost = {
      id: `custom-${Date.now()}`,
      slug,
      title: title.trim(),
      category,
      author: profile.handle,
      authorBadge: profile.rank.toUpperCase(),
      authorLevel: profile.level,
      createdAt: "Agora mesmo",
      upvotes: 1,
      repliesCount: 0,
      tags: tagsInput.split(",").map((t) => t.trim()).filter(Boolean),
      content: content.trim(),
    };

    const next = [newPost, ...customPosts];
    setCustomPosts(next);
    try {
      localStorage.setItem(FORUM_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }

    setTitle("");
    setContent("");
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07080c] text-slate-100 cyber-grid">
      <Navbar />

      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 flex-1">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-8 border-b border-slate-800/80">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-2">
              <Users className="h-4 w-4" />
              Underground Knowledge Base
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
              Fórum & Comunidade HackerCraft
            </h1>
            <p className="mt-2 text-slate-400 text-sm max-w-2xl font-sans">
              Compartilhe PoCs de vulnerabilidades, scripts ofensivos, writeups de desafios CTF e discussões sobre análise de malwares reais.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold font-mono text-xs transition shadow-[0_0_15px_rgba(16,185,129,0.3)] shrink-0"
          >
            <PlusCircle className="h-4 w-4" />
            NOVO TÓPICO / SCRIPT
          </button>
        </div>

        {/* Search & Categories */}
        <div className="space-y-4 mb-8">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por título, #tag ou autor..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0c0f18] border border-slate-800 focus:border-emerald-500 text-sm text-slate-200 placeholder:text-slate-600 outline-none font-sans"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  selectedCategory === cat
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Posts List */}
        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const isCustom = post.id.startsWith("custom-");
            const voted = upvotedIds.includes(post.id);
            const displayVotes = post.upvotes + (voted ? 1 : 0);

            const CardInner = (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="px-2.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/30 text-emerald-400 font-bold text-[11px]">
                      {post.category}
                    </span>
                    {post.verifiedByAdmin && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-cyan-400 font-mono">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        PoC Verificada
                      </span>
                    )}
                    <span className="text-slate-500">
                      • Postado por <strong className="text-slate-300">{post.author}</strong> ({post.authorBadge})
                    </span>
                    <span className="text-slate-500">• {post.createdAt}</span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-slate-100 group-hover:text-emerald-400 transition-colors leading-snug">
                    {post.title}
                  </h2>

                  {isCustom && (
                    <p className="text-xs text-slate-400 font-sans whitespace-pre-wrap line-clamp-3">
                      {post.content}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {post.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-slate-400"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Engagement stats */}
                <div className="shrink-0 flex items-center md:flex-col justify-end gap-3 text-xs font-mono text-slate-400 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                  <button
                    onClick={(e) => toggleUpvote(e, post.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition ${
                      voted
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                        : "bg-slate-900 border-slate-800 hover:border-emerald-500/40"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="font-bold">{displayVotes}</span>
                  </button>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>{post.repliesCount} respostas</span>
                  </div>
                </div>
              </div>
            );

            return isCustom ? (
              <div
                key={post.id}
                className="group block p-6 rounded-2xl bg-[#0c0f18]/90 border border-emerald-500/30"
              >
                {CardInner}
              </div>
            ) : (
              <Link
                key={post.id}
                href={`/forum/${post.slug}`}
                className="group block p-6 rounded-2xl bg-[#0c0f18]/90 border border-slate-800 hover:border-emerald-500/40 transition-all duration-200 hover:shadow-[0_0_25px_rgba(16,185,129,0.1)]"
              >
                {CardInner}
              </Link>
            );
          })}

          {filteredPosts.length === 0 && (
            <div className="p-12 text-center rounded-2xl bg-[#0c0f18] border border-slate-800 text-slate-400 font-mono text-sm">
              Nenhum tópico encontrado para os filtros atuais.
            </div>
          )}
        </div>
      </main>

      {/* New Topic Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#0c0f18] border border-emerald-500/40 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="font-mono font-bold text-slate-100">Publicar Novo Tópico / Script</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-slate-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-300 mb-1">Título do Tópico</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ex: [SCRIPT] Scanner de portas assíncrono em Go"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 text-slate-100 outline-none font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ForumPost["category"])}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 outline-none"
                  >
                    <option value="Red Team Scripts">Red Team Scripts</option>
                    <option value="Bypass AV/EDR">Bypass AV/EDR</option>
                    <option value="Writeups CTF">Writeups CTF</option>
                    <option value="Exploits">Exploits</option>
                    <option value="Malware Analysis">Malware Analysis</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Tags (separadas por vírgula)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Conteúdo / PoC / Código</label>
                <textarea
                  required
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Descreva a técnica, cole o script ou explique a mitigação..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-emerald-500 text-slate-100 outline-none font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                >
                  Publicar Tópico
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
