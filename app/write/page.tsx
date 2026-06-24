"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

const CATEGORIES = ["업무/직장", "글쓰기", "개발", "마케팅", "창작", "학습"];

export default function WritePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) router.push("/login");
      else setUser(user);
    };
    checkAuth();
  }, [router]);

  const handleSubmit = async () => {
    if (!title || !description || !content || !category) {
      setError("모든 항목을 입력해주세요.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("alt_prompts").insert({
      title,
      description,
      content,
      category,
      author_nickname: user?.user_metadata?.nickname || user?.email,
      author_id: user?.id,
      likes_count: 0,
    });
    setLoading(false);
    if (error) {
      setError("저장 중 오류가 발생했어요.");
      console.error(error);
    } else {
      router.push("/feed");
    }
  };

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
        <div className="mb-8">
          <h1 className="text-white text-2xl font-bold mb-1">프롬프트 작성</h1>
          <p className="text-slate-400 text-sm">나만의 AI 프롬프트를 커뮤니티와 공유해보세요</p>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-500/10 text-red-400 text-sm rounded-xl border border-red-500/20">
            {error}
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">제목 *</label>
            <input
              type="text"
              placeholder="프롬프트 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">카테고리 *</label>
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    category === cat
                      ? "bg-purple-600 text-white"
                      : "bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:border-purple-500"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">한 줄 소개 *</label>
            <input
              type="text"
              placeholder="이 프롬프트가 어떤 역할을 하는지 짧게 설명해주세요"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">프롬프트 내용 *</label>
            <textarea
              placeholder="AI에게 전달할 프롬프트 내용을 입력하세요. [대괄호]로 사용자가 채울 부분을 표시하면 좋아요."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm resize-none font-mono"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-purple-600 text-white py-3.5 rounded-xl font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 text-sm"
          >
            {loading ? "저장 중..." : "프롬프트 공유하기"}
          </button>
        </div>
      </main>
    </div>
  );
}
