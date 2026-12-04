"use client";

import { useState } from "react";
import { LockKeyhole, Sparkles, ArrowRight, Eye, EyeOff, BookOpen, Film, Layers } from "lucide-react";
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
    <div className="min-h-[82vh] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md rounded-[16px] bg-[var(--surface-card)] border border-[var(--border-default)] p-6 sm:p-8 shadow-[var(--shadow-panel)] relative z-10 space-y-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--accent-tech)] text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CHEN TECH STUDIO · 工业化内容引擎</span>
          </div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
            {register ? "创建创作者账号" : "登录小说与短剧工作流"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            登录后即可无缝使用自动化设定集、正文递推、电影级分镜提示词与云端书架同步
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 py-3 border-y border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] text-center">
          <div className="flex flex-col items-center gap-1">
            <BookOpen className="w-4 h-4 text-[var(--accent-tech)]" />
            <span>长篇自动接力</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Film className="w-4 h-4 text-[var(--accent-violet)]" />
            <span>电影级分镜</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Layers className="w-4 h-4 text-[var(--status-live)]" />
            <span>云端书架绑定</span>
          </div>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-[10px] bg-[var(--surface-recessed)] border border-[var(--border-subtle)] text-xs">
          <button
            type="button"
            onClick={() => {
              setRegister(false);
              setError("");
            }}
            className={`py-2 rounded-[7px] font-semibold transition-colors cursor-pointer ${
              !register
                ? "bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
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
            className={`py-2 rounded-[7px] font-semibold transition-colors cursor-pointer ${
              register
                ? "bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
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
              className="w-full rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)]"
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
                className="w-full rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)] pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-[8px] bg-[var(--quant-up)]/10 border border-[var(--quant-up)]/30 text-[var(--quant-up)] text-xs text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-[8px] font-semibold text-xs bg-[var(--cta-primary-bg)] text-[var(--cta-primary-fg)] hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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
  );
}
