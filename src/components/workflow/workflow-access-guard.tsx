"use client";

import Image from "next/image";
import { useState } from "react";
import { LockKeyhole, ArrowRight, Eye, EyeOff, BookOpen, Film, Layers, Clapperboard } from "lucide-react";
import { useRouter } from "next/navigation";

export function WorkflowAccessGuard({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("请输入账号和密码");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const res = await fetch("/api-workspace-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: register ? "register" : "login",
          username: username.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        setError(data?.error || data?.message || (register ? "注册失败，账号可能已存在" : "登录失败，请检查账号密码"));
        return;
      }

      router.refresh();
      window.location.reload();
    } catch {
      setError("网络服务异常，请稍后重试");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-shell min-h-[78vh] flex items-center justify-center py-10">
      <div className="w-full max-w-4xl overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-panel)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left 6 Cols: Deep Cinema Studio Stage */}
        <div className="lg:col-span-6 bg-[#12141A] p-7 sm:p-10 text-[#F4F3EE] flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#F59E0B]">
              <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cinema Storyboard Studio</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
              AI 小说与影视分镜流式创作工作台
            </h1>
            <p className="text-sm leading-7 text-[#C3C7D0]">
              从故事圣经、连续正文接力、主角视觉资产到可灵 / Runway 视频分镜脚本，一站式完成工业化短剧制作。
            </p>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[16px] border border-white/10">
            <Image
              src="/images/blog-covers/multimodal-dit.webp"
              alt="AI 影视分镜工作台"
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3.5 font-mono text-[11px] text-white/85">
              35mm Anamorphic · 5-Stage Pipeline
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-[11px] text-[#C3C7D0] text-center">
            <div className="flex flex-col items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
              <span>长篇自动接力</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Film className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              <span>电影级分镜</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#34D399]" aria-hidden="true" />
              <span>云端书架同步</span>
            </div>
          </div>
        </div>

        {/* Right 6 Cols: Clean Auth Form */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              {register ? "创建创作者账号" : "登录小说与短剧工作流"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:balance]">
              登录后即可无缝开启设定集生成、正文递推、影视分镜与云端书架同步
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-xs">
            <button
              type="button"
              onClick={() => {
                setRegister(false);
                setError("");
              }}
              className={`py-2 rounded-full font-semibold transition-all cursor-pointer ${
                !register
                  ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              创作者登录
            </button>
            <button
              type="button"
              onClick={() => {
                setRegister(true);
                setError("");
              }}
              className={`py-2 rounded-full font-semibold transition-all cursor-pointer ${
                register
                  ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              免费注册账号
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-primary)]">创作者账号 / 邮箱</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入您的邮箱或用户名"
                className="w-full rounded-[12px] bg-[var(--surface-card)] border border-[var(--border-default)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-primary)]">访问密码</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full rounded-[12px] bg-[var(--surface-card)] border border-[var(--border-default)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)] pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-[12px] bg-[var(--quant-up)]/10 border border-[var(--quant-up)]/30 text-[var(--quant-up)] text-xs text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[42px] py-2.5 rounded-full font-semibold text-xs bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {busy ? (
                <span>正在验证身份...</span>
              ) : (
                <>
                  <LockKeyhole className="w-3.5 h-3.5" />
                  <span>{register ? "立即注册并开启工作流" : "验证身份并进入工作台"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {!configured && (
            <p className="text-[11px] text-[var(--quant-warn)] text-center">
              提示：当前若未配置全局管理密钥，注册首个账号即可自动绑定为主创账号。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
