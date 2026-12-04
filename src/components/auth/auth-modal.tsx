"use client";

import { useState, useEffect } from "react";
import { LockKeyhole, User, KeyRound, Terminal, ArrowRight, X, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useAuth } from "./auth-provider";

function AuthModalDialog({
  initialMode,
  closeAuthModal,
  configured,
  refreshSession,
}: {
  initialMode: "login" | "register";
  closeAuthModal: () => void;
  configured: boolean;
  refreshSession: () => Promise<unknown>;
}) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAuthModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeAuthModal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api-workspace-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: username.trim(),
          password,
          action: mode,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "验证失败，请重试");
      }
      setPassword("");
      await refreshSession();
      window.dispatchEvent(new CustomEvent("auth-state-changed"));
      closeAuthModal();
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/market")) {
        window.location.reload();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "请求失败，请稍后再试");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={closeAuthModal}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === "register" ? "创建专属账号" : "登录您的账号"}
        className="relative w-full max-w-md rounded-[16px] bg-[var(--surface-elevated)] border border-[var(--border-default)] shadow-[var(--shadow-lift)] overflow-hidden z-10"
      >
        <div className="relative bg-[var(--surface-card)] border-b border-[var(--border-subtle)] px-6 pt-6 pb-5 text-center space-y-2">
          <button
            type="button"
            onClick={closeAuthModal}
            className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            aria-label="关闭弹窗"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--accent-tech)] text-xs font-mono">
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CHEN TECH STUDIO // ACCESS</span>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {mode === "register" ? "创建专属账号" : "登录您的账号"}
          </h2>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            登录后同步专属 AI 对话记忆、解锁实盘量化看板与云端书架
          </p>
        </div>

        <div className="p-6 space-y-5 text-[var(--text-primary)]">
          <div className="grid grid-cols-2 p-1 rounded-[10px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2 rounded-[7px] font-semibold transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              账号登录
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`py-2 rounded-[7px] font-semibold transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              快速注册
            </button>
          </div>

          <form className="space-y-4 text-xs" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="auth-username"
                className="text-[var(--text-primary)] font-medium mb-1.5 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                  <span>账号 / 用户名</span>
                </span>
                <span className="text-xs text-[var(--text-muted)]">2–64 位字符</span>
              </label>
              <input
                id="auth-username"
                type="text"
                autoComplete="username"
                placeholder="输入用户名或账号"
                required
                disabled={!configured || busy}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)] font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="text-[var(--text-primary)] font-medium mb-1.5 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                  <span>密码</span>
                </span>
                <span className="text-xs text-[var(--text-muted)]">至少 6 位字符</span>
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  minLength={6}
                  maxLength={128}
                  placeholder="输入密码"
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  required
                  disabled={!configured || busy}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)] font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1.5 rounded-[6px] cursor-pointer"
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {!configured && (
              <p role="status" className="text-xs text-[var(--text-secondary)] bg-[var(--surface-recessed)] p-2.5 rounded-[8px] border border-[var(--border-default)]">
                账户鉴权系统暂未就绪，请稍后访问。
              </p>
            )}

            {error && (
              <p role="alert" className="text-xs text-[var(--quant-up)] bg-[var(--quant-up)]/10 p-3 rounded-[8px] border border-[var(--quant-up)]/30">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!configured || busy}
              className="w-full min-h-[42px] mt-2 py-2.5 px-4 rounded-[8px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] font-semibold text-sm transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {busy ? (
                <span>正在验证中...</span>
              ) : mode === "register" ? (
                <>
                  <span>立即注册并登录</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  <LockKeyhole className="w-4 h-4" aria-hidden="true" />
                  <span>立即安全登录</span>
                </>
              )}
            </button>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--status-live)]" aria-hidden="true" />
                <span>AI 记忆与持仓云端隔离</span>
              </span>
              <a href="/privacy" className="text-[var(--accent-tech)] font-medium hover:underline">
                隐私安全
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AuthModal() {
  const { isAuthModalOpen, authModalMode, closeAuthModal, configured, refreshSession } = useAuth();
  if (!isAuthModalOpen) return null;

  return (
    <AuthModalDialog
      key={`${authModalMode}-${isAuthModalOpen}`}
      initialMode={authModalMode}
      closeAuthModal={closeAuthModal}
      configured={configured}
      refreshSession={refreshSession}
    />
  );
}
