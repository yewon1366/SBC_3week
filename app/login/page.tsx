"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

function LeftPanel() {
  return (
    <div className="hidden lg:flex lg:w-1/2 bg-slate-900 flex-col justify-between p-12">
      <div>
        <div className="flex items-center gap-2 mb-16">
          <span className="text-purple-400 text-2xl">✦</span>
          <span className="text-white text-2xl font-bold">Alt</span>
        </div>
        <h2 className="text-white text-4xl font-bold leading-tight mb-4">
          AI + Prompt
        </h2>
        <p className="text-slate-400 text-lg mb-10 leading-relaxed">
          키보드의 Alt 키가 다른 키와 조합해<br />
          새로운 명령을 만들듯,<br />
          AI는 이제 모든 업무의 보조키입니다.
        </p>
        <div className="space-y-4">
          {["검증된 프롬프트 템플릿 모음", "카테고리별 프롬프트 탐색", "커뮤니티 평가 및 리뷰 시스템"].map((f) => (
            <div key={f} className="flex items-center gap-3">
              <span className="text-purple-400 font-bold">✓</span>
              <span className="text-slate-300">{f}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-slate-600 text-sm">© 2025 Alt. AI 프롬프트 공유 플랫폼</p>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("이메일과 비밀번호를 입력해주세요.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("이메일 또는 비밀번호가 올바르지 않아요.");
    } else {
      router.push("/feed");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="min-h-screen flex">
      <LeftPanel />

      <div className="flex-1 flex items-center justify-center px-8 py-12 bg-white">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <span className="text-purple-600 text-xl">✦</span>
            <span className="text-slate-900 text-xl font-bold">Alt</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">다시 만나서 반가워요</h1>
            <p className="text-slate-500 mt-1 text-sm">Alt 커뮤니티로 돌아온 걸 환영해요</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">이메일</label>
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">비밀번호</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="비밀번호를 입력하세요"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-16 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs hover:text-slate-600"
                >
                  {showPassword ? "숨기기" : "보기"}
                </button>
              </div>
            </div>
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-purple-600 text-white py-3.5 rounded-xl font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 text-sm mt-2"
            >
              {loading ? "로그인 중..." : "로그인"}
            </button>
            <p className="text-center text-sm text-slate-500">
              계정이 없으신가요?{" "}
              <a href="/register" className="text-purple-600 font-semibold hover:underline">
                회원가입
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
