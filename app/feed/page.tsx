"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { SAMPLE_PROMPTS, type Prompt } from "../../lib/sample-prompts";

const CATEGORIES = ["전체", "업무/직장", "글쓰기", "개발", "마케팅", "창작", "학습"];

export default function FeedPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("전체");
  const [search, setSearch] = useState("");
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      setUser(user);

      const { data, error } = await supabase
        .from("alt_prompts")
        .select("*")
        .order("created_at", { ascending: false });
      const dbPrompts = (data && !error) ? data : [];
      const dbIds = new Set(dbPrompts.map((p: any) => p.id));
      const basePrompts = [
        ...dbPrompts,
        ...SAMPLE_PROMPTS.filter((p) => !dbIds.has(p.id)),
      ];

      const { data: allLikes, error: likesError } = await supabase.from("alt_likes").select("prompt_id");
      const countMap: Record<number, number> = {};
      allLikes?.forEach((l: any) => {
        countMap[l.prompt_id] = (countMap[l.prompt_id] || 0) + 1;
      });
      // alt_likes 테이블이 존재하면 항상 거기서 센 값 사용 (DB의 오염된 값 무시)
      setPrompts(basePrompts.map((p) => ({
        ...p,
        likes_count: !likesError ? (countMap[p.id] ?? 0) : p.likes_count,
      })));

      const { data: likesData } = await supabase
        .from("alt_likes")
        .select("prompt_id")
        .eq("user_id", user.id);
      setLikedIds(new Set(likesData?.map((l: any) => l.prompt_id) || []));

      setLoading(false);
    };
    init();
  }, [router]);

  const saveNickname = async () => {
    if (!nicknameInput.trim()) return;
    const newNickname = nicknameInput.trim();
    await supabase.from("alt_prompts").update({ author_nickname: newNickname }).eq("author_id", user.id);
    await supabase.from("alt_comments").update({ author_nickname: newNickname }).eq("author_id", user.id);
    setPrompts((prev) =>
      prev.map((p) => (p.author_id === user.id ? { ...p, author_nickname: newNickname } : p))
    );
    const { data, error } = await supabase.auth.updateUser({ data: { nickname: newNickname } });
    if (!error && data.user) setUser(data.user);
    setEditingNickname(false);
  };

  const deletePost = async (e: React.MouseEvent, promptId: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("게시물을 삭제할까요?")) return;
    setPrompts((prev) => prev.filter((p) => p.id !== promptId));
    const { error } = await supabase.from("alt_prompts").delete().eq("id", promptId);
    if (error) console.error("삭제 실패:", error.code, error.message);
  };

  const toggleLike = async (e: React.MouseEvent, prompt: Prompt) => {
    e.preventDefault();
    if (!user) return;

    const isLiked = likedIds.has(prompt.id);
    const newCount = Math.max(0, prompt.likes_count + (isLiked ? -1 : 1));

    setLikedIds((prev) => {
      const next = new Set(prev);
      if (isLiked) next.delete(prompt.id);
      else next.add(prompt.id);
      return next;
    });
    setPrompts((prev) =>
      prev.map((p) => (p.id === prompt.id ? { ...p, likes_count: newCount } : p))
    );

    if (isLiked) {
      await supabase.from("alt_likes").delete().eq("prompt_id", prompt.id).eq("user_id", user.id);
    } else {
      await supabase.from("alt_likes").insert({ prompt_id: prompt.id, user_id: user.id });
    }
    await supabase.from("alt_prompts").update({ likes_count: newCount }).eq("id", prompt.id);
  };

  const filtered = prompts.filter((p) => {
    const matchCat = activeCategory === "전체" || p.category === activeCategory;
    const matchSearch = p.title.includes(search) || p.description.includes(search);
    return matchCat && matchSearch;
  });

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

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-purple-400 text-lg">✦</span>
            <span className="text-white font-bold text-xl">Alt</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/write"
              className="bg-purple-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              + 게시물 작성
            </Link>
            {editingNickname ? (
              <div className="hidden sm:flex items-center gap-2">
                <input
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") saveNickname(); if (e.key === "Escape") setEditingNickname(false); }}
                  autoFocus
                  className="bg-slate-800 border border-purple-500 rounded-lg px-2 py-1 text-white text-sm w-28 focus:outline-none"
                />
                <button onClick={saveNickname} className="text-purple-400 text-xs hover:text-purple-300">저장</button>
                <button onClick={() => setEditingNickname(false)} className="text-slate-500 text-xs hover:text-slate-300">취소</button>
              </div>
            ) : (
              <button
                onClick={() => { setNicknameInput(user?.user_metadata?.nickname || ""); setEditingNickname(true); }}
                className="hidden sm:flex items-center gap-1 text-slate-400 text-sm hover:text-white transition-colors group"
              >
                {user?.user_metadata?.nickname || user?.email}
                <span className="text-slate-600 text-xs group-hover:text-slate-400">✎</span>
              </button>
            )}
            <button
              onClick={async () => { await supabase.auth.signOut(); router.push("/login"); }}
              className="text-slate-400 hover:text-white text-sm transition-colors"
            >
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-white text-3xl font-bold mb-2">피드</h1>
          <p className="text-slate-400 text-sm">질문하고, 답하고, 좋은 정보를 함께 나눠요</p>
        </div>

        <div className="mb-5">
          <input
            type="text"
            placeholder="게시물 검색..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          />
        </div>

        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-purple-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-purple-400 text-4xl mb-4">✦</div>
            <p className="text-slate-400">해당하는 게시물이 없어요</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((prompt) => (
              <Link
                key={prompt.id}
                href={`/feed/${prompt.id}`}
                className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-purple-500/50 transition-all hover:bg-slate-800/80 block"
              >
                <span className="inline-block bg-purple-500/20 text-purple-400 text-xs font-medium px-3 py-1 rounded-full mb-4">
                  {prompt.category}
                </span>
                <h3 className="text-white font-bold text-base mb-2 leading-snug">
                  {prompt.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-5 line-clamp-3">
                  {prompt.description}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-700">
                  <span className="text-slate-500 text-xs">{prompt.author_nickname}</span>
                  <div className="flex items-center gap-3">
                    {prompt.author_id === user?.id && (
                      <button
                        onClick={(e) => deletePost(e, prompt.id)}
                        className="text-slate-600 hover:text-red-400 text-xs transition-colors"
                      >
                        삭제
                      </button>
                    )}
                    <button
                      onClick={(e) => toggleLike(e, prompt)}
                      className={`flex items-center gap-1 text-sm transition-colors ${
                        likedIds.has(prompt.id)
                          ? "text-pink-400"
                          : "text-slate-500 hover:text-pink-400"
                      }`}
                    >
                      {likedIds.has(prompt.id) ? "♥" : "♡"} {prompt.likes_count}
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
