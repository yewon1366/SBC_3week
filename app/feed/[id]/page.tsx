"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import { SAMPLE_PROMPTS, type Prompt } from "../../../lib/sample-prompts";

export default function PromptDetailPage() {
  const router = useRouter();
  const { id } = useParams();
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }

      const { data } = await supabase
        .from("alt_prompts")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setPrompt(data);
      } else {
        const sample = SAMPLE_PROMPTS.find((p) => p.id === Number(id));
        setPrompt(sample ?? null);
      }
      setLoading(false);
    };
    init();
  }, [id, router]);

  const handleCopy = () => {
    if (!prompt) return;
    navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-purple-400 text-3xl mb-3">✦</div>
          <p className="text-slate-400 text-sm">불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">프롬프트를 찾을 수 없어요.</p>
          <Link href="/feed" className="text-purple-400 hover:underline text-sm">← 피드로 돌아가기</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-purple-400 text-lg">✦</span>
            <span className="text-white font-bold text-xl">Alt</span>
          </div>
          <Link href="/feed" className="text-slate-400 hover:text-white text-sm transition-colors">
            ← 피드로 돌아가기
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-6">
          <span className="inline-block bg-purple-500/20 text-purple-400 text-xs font-medium px-3 py-1 rounded-full mb-4">
            {prompt.category}
          </span>
          <h1 className="text-white text-2xl font-bold mb-2">{prompt.title}</h1>
          <p className="text-slate-400 text-sm">{prompt.description}</p>
          <div className="flex items-center gap-3 mt-3">
            <span className="text-slate-500 text-xs">{prompt.author_nickname}</span>
            <span className="text-slate-600 text-xs">·</span>
            <span className="text-slate-500 text-xs">♥ {prompt.likes_count}</span>
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-700">
            <span className="text-slate-400 text-xs font-medium">프롬프트</span>
            <button
              onClick={handleCopy}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                copied
                  ? "bg-green-500/20 text-green-400"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {copied ? "복사됨 ✓" : "복사하기"}
            </button>
          </div>
          <pre className="px-5 py-5 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
            {prompt.content}
          </pre>
        </div>
      </main>
    </div>
  );
}
