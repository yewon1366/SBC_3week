"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

const CATEGORIES = ["전체", "업무/직장", "글쓰기", "개발", "마케팅", "창작", "학습"];

type Prompt = {
  id: number;
  title: string;
  description: string;
  category: string;
  author_nickname: string;
  likes_count: number;
  created_at: string;
};

const SAMPLE_PROMPTS: Prompt[] = [
  {
    id: 1,
    title: "비즈니스 이메일 작성 도우미",
    description: "상황에 맞는 전문적인 비즈니스 이메일을 빠르게 작성해드립니다. 제목, 본문, 마무리 인사까지 완성도 높게 생성해요.",
    category: "업무/직장",
    author_nickname: "prompto",
    likes_count: 142,
    created_at: "2025-06-20",
  },
  {
    id: 2,
    title: "코드 리뷰어",
    description: "작성한 코드의 버그, 성능 문제, 가독성을 체계적으로 분석하고 개선 방안을 제안해줍니다.",
    category: "개발",
    author_nickname: "devmaster",
    likes_count: 98,
    created_at: "2025-06-19",
  },
  {
    id: 3,
    title: "블로그 포스트 구조 설계",
    description: "주제를 입력하면 SEO 친화적인 블로그 구조와 소제목, 핵심 내용을 자동으로 설계해줍니다.",
    category: "글쓰기",
    author_nickname: "writer_k",
    likes_count: 76,
    created_at: "2025-06-18",
  },
  {
    id: 4,
    title: "마케팅 카피라이팅",
    description: "제품이나 서비스의 특징을 입력하면 클릭율을 높이는 광고 카피와 CTA 문구를 생성해줍니다.",
    category: "마케팅",
    author_nickname: "mktpro",
    likes_count: 115,
    created_at: "2025-06-17",
  },
  {
    id: 5,
    title: "단편 소설 시작 도우미",
    description: "장르와 주인공 설정을 넣으면 독자를 끌어당기는 첫 문단을 여러 버전으로 생성해줍니다.",
    category: "창작",
    author_nickname: "novelist_j",
    likes_count: 63,
    created_at: "2025-06-16",
  },
  {
    id: 6,
    title: "개념 쉽게 설명하기",
    description: "어려운 개념을 초등학생도 이해할 수 있도록 비유와 예시를 활용해 쉽게 풀어설명해줍니다.",
    category: "학습",
    author_nickname: "teacherbot",
    likes_count: 89,
    created_at: "2025-06-15",
  },
];

export default function FeedPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("전체");
  const [search, setSearch] = useState("");
  const [prompts, setPrompts] = useState<Prompt[]>([]);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUser(user);

      const { data, error } = await supabase
        .from("alt_prompts")
        .select("*")
        .order("created_at", { ascending: false });

      setPrompts(data && !error && data.length > 0 ? data : SAMPLE_PROMPTS);
      setLoading(false);
    };
    init();
  }, [router]);

  const filtered = prompts.filter((p) => {
    const matchCat = activeCategory === "전체" || p.category === activeCategory;
    const matchSearch =
      p.title.includes(search) || p.description.includes(search);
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
          <div className="flex items-center gap-4">
            <span className="text-slate-400 text-sm hidden sm:block">
              {user?.user_metadata?.nickname || user?.email}
            </span>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                router.push("/login");
              }}
              className="text-slate-400 hover:text-white text-sm transition-colors"
            >
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-white text-3xl font-bold mb-2">프롬프트 피드</h1>
          <p className="text-slate-400 text-sm">커뮤니티가 검증한 최고의 AI 프롬프트를 발견하세요</p>
        </div>

        <div className="mb-5">
          <input
            type="text"
            placeholder="프롬프트 검색..."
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
            <p className="text-slate-400">해당하는 프롬프트가 없어요</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((prompt) => (
              <div
                key={prompt.id}
                className="bg-slate-800 rounded-2xl p-6 border border-slate-700 hover:border-purple-500/50 transition-all hover:bg-slate-800/80 cursor-pointer"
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
                  <span className="text-slate-500 text-xs flex items-center gap-1">
                    ♥ {prompt.likes_count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
