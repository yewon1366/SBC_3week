"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

const INTERESTS = ["업무/직장", "글쓰기", "개발", "마케팅", "창작", "학습"];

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

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStep1 = () => {
    if (!nickname || !email || !password || !confirmPassword) {
      setError("모든 항목을 입력해주세요.");
      return;
    }
    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않아요.");
      return;
    }
    if (password.length < 6) {
      setError("비밀번호는 6자 이상이어야 해요.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleRegister = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nickname, interests: selectedInterests },
      },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      router.push("/feed");
    }
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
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
            <div className="flex items-center gap-3 mb-3">
              <div className={`h-1.5 w-10 rounded-full ${step >= 1 ? "bg-purple-500" : "bg-slate-200"}`} />
              <div className={`h-1.5 w-10 rounded-full ${step >= 2 ? "bg-purple-500" : "bg-slate-200"}`} />
              <span className="text-xs text-slate-400">{step} / 2</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {step === 1 ? "계정 만들기" : `어서오세요, ${nickname}님!`}
            </h1>
            <p className="text-slate-500 mt-1 text-sm">
              {step === 1
                ? "Alt에서 최고의 AI 프롬프트를 발견하세요"
                : "관심 분야를 선택해주세요 (선택사항)"}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
              {error}
            </div>
          )}

          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">닉네임</label>
                <input
                  type="text"
                  placeholder="사용할 닉네임을 입력하세요"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">이메일</label>
                <input
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">비밀번호</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="6자 이상 입력하세요"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">비밀번호 확인</label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="비밀번호를 다시 입력하세요"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-16 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs hover:text-slate-600"
                  >
                    {showConfirm ? "숨기기" : "보기"}
                  </button>
                </div>
              </div>
              <button
                onClick={handleStep1}
                className="w-full bg-purple-600 text-white py-3.5 rounded-xl font-semibold hover:bg-purple-700 transition-colors text-sm mt-2"
              >
                다음 단계로
              </button>
              <p className="text-center text-sm text-slate-500">
                이미 계정이 있으신가요?{" "}
                <a href="/login" className="text-purple-600 font-semibold hover:underline">
                  로그인
                </a>
              </p>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {INTERESTS.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${
                      selectedInterests.includes(interest)
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : "border-slate-200 text-slate-600 hover:border-purple-300 hover:bg-slate-50"
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
              <button
                onClick={handleRegister}
                disabled={loading}
                className="w-full bg-purple-600 text-white py-3.5 rounded-xl font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 text-sm"
              >
                {loading ? "가입 중..." : "시작하기"}
              </button>
              <button
                onClick={() => setStep(1)}
                className="w-full mt-3 text-slate-500 text-sm hover:text-slate-700 transition-colors"
              >
                ← 이전 단계로
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
