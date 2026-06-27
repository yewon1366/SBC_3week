"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import { SAMPLE_PROMPTS, type Prompt } from "../../../lib/sample-prompts";

type Comment = {
  id: number;
  content: string;
  author_nickname: string;
  created_at: string;
};

export default function PromptDetailPage() {
  const router = useRouter();
  const { id } = useParams();
  const [user, setUser] = useState<any>(null);
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      setUser(user);

      const { data } = await supabase
        .from("alt_prompts")
        .select("*")
        .eq("id", id)
        .single();

      const postData = data ?? SAMPLE_PROMPTS.find((p) => p.id === Number(id)) ?? null;
      setPrompt(postData);

      if (data) {
        const { count: realCount } = await supabase
          .from("alt_likes")
          .select("*", { count: "exact", head: true })
          .eq("prompt_id", id);
        setLikesCount(realCount ?? postData?.likes_count ?? 0);

        const { data: likeData } = await supabase
          .from("alt_likes")
          .select("id")
          .eq("prompt_id", id)
          .eq("user_id", user.id)
          .single();
        setLiked(!!likeData);

        const { data: commentsData } = await supabase
          .from("alt_comments")
          .select("*")
          .eq("prompt_id", id)
          .order("created_at", { ascending: true });
        setComments(commentsData || []);
      }

      setLoading(false);
    };
    init();
  }, [id, router]);

  const toggleLike = async () => {
    if (!user || !prompt) return;
    const newLiked = !liked;
    const newCount = Math.max(0, likesCount + (newLiked ? 1 : -1));
    setLiked(newLiked);
    setLikesCount(newCount);

    if (newLiked) {
      await supabase.from("alt_likes").insert({ prompt_id: prompt.id, user_id: user.id });
    } else {
      await supabase.from("alt_likes").delete().eq("prompt_id", prompt.id).eq("user_id", user.id);
    }
    await supabase.from("alt_prompts").update({ likes_count: newCount }).eq("id", prompt.id);
  };

  const submitComment = async () => {
    if (!commentText.trim() || !user || !prompt) return;
    setSubmitting(true);
    const { data, error } = await supabase
      .from("alt_comments")
      .insert({
        prompt_id: prompt.id,
        content: commentText.trim(),
        author_nickname: user.user_metadata?.nickname || user.email,
        author_id: user.id,
      })
      .select()
      .single();
    setSubmitting(false);
    if (!error && data) {
      setComments((prev) => [...prev, data]);
      setCommentText("");
    }
  };

  const deletePost = async () => {
    if (!prompt || !user) return;
    if (!confirm("게시물을 삭제할까요?")) return;
    await supabase.from("alt_prompts").delete().eq("id", prompt.id);
    router.push("/feed");
  };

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
          <p className="text-slate-400 mb-4">게시물을 찾을 수 없어요.</p>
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
        {/* 게시물 헤더 */}
        <div className="mb-6">
          <span className="inline-block bg-purple-500/20 text-purple-400 text-xs font-medium px-3 py-1 rounded-full mb-4">
            {prompt.category}
          </span>
          <h1 className="text-white text-2xl font-bold mb-2">{prompt.title}</h1>
          <p className="text-slate-400 text-sm">{prompt.description}</p>
          <div className="flex items-center gap-4 mt-4">
            <span className="text-slate-500 text-xs">{prompt.author_nickname}</span>
            <button
              onClick={toggleLike}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                liked ? "text-pink-400" : "text-slate-500 hover:text-pink-400"
              }`}
            >
              {liked ? "♥" : "♡"} {likesCount}
            </button>
            {prompt.author_id === user?.id && (
              <button
                onClick={deletePost}
                className="text-slate-500 hover:text-red-400 text-sm transition-colors ml-auto"
              >
                게시물 삭제
              </button>
            )}
          </div>
        </div>

        {/* 본문 */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden mb-8">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-700">
            <span className="text-slate-400 text-xs font-medium">본문</span>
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

        {/* 댓글 */}
        <div>
          <h2 className="text-white font-bold text-base mb-5">
            댓글 {comments.length > 0 && <span className="text-slate-400 font-normal text-sm">{comments.length}개</span>}
          </h2>

          {/* 댓글 입력 */}
          <div className="flex gap-3 mb-6">
            <input
              type="text"
              placeholder="댓글을 입력하세요..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) submitComment(); }}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
            />
            <button
              onClick={submitComment}
              disabled={submitting || !commentText.trim()}
              className="bg-purple-600 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-40"
            >
              등록
            </button>
          </div>

          {/* 댓글 목록 */}
          {comments.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">첫 번째 댓글을 남겨보세요</p>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="bg-slate-800/60 rounded-xl px-5 py-4 border border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-purple-400 text-xs font-medium">{comment.author_nickname}</span>
                    <span className="text-slate-600 text-xs">
                      {new Date(comment.created_at).toLocaleDateString("ko-KR")}
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">{comment.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
