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
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closeAuthModal}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === "register" ? "创建专属账号" : "登录您的账号"}
        className="relative w-full max-w-md rounded-[14px] bg-[#18181C] border border-white/[0.16] shadow-[0_24px_64px_rgba(0,0,0,0.72)] overflow-hidden z-10"
      >
        <div className="relative bg-[#111114] border-b border-white/[0.08] px-6 pt-6 pb-5 text-center space-y-2">
          <button
            type="button"
            onClick={closeAuthModal}
            className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-[6px] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18181C] transition-colors cursor-pointer"
            aria-label="关闭弹窗"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#0D0D10] border border-white/10 text-[#38BDF8] text-xs font-mono">
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CHEN TECH STUDIO // ACCESS</span>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-[#F4F4F5]">
            {mode === "register" ? "创建专属账号" : "登录您的账号"}
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            登录后同步专属 AI 对话记忆、解锁实盘量化看板与云端书架
          </p>
        </div>

        <div className="p-6 space-y-5 text-[#F4F4F5]">
          <div className="grid grid-cols-2 p-1 rounded-[8px] bg-[#0D0D10] border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`py-2 rounded-[6px] font-semibold transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-[#18181C] text-[#F4F4F5] border border-white/15"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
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
              className={`py-2 rounded-[6px] font-semibold transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-[#18181C] text-[#F4F4F5] border border-white/15"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
              }`}
            >
              快速注册
            </button>
          </div>

          <form className="space-y-4 text-xs" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="auth-username"
                className="text-[#F4F4F5] font-medium mb-1.5 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#A1A1AA]" aria-hidden="true" />
                  <span>账号 / 用户名</span>
                </span>
                <span className="text-xs text-[#A1A1AA]">2–64 位字符</span>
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
                className="w-full px-3.5 py-2.5 rounded-[6px] border border-white/10 bg-[#0D0D10] text-[#F4F4F5] text-sm placeholder:text-[#A1A1AA]/70 focus:border-[#38BDF8] font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="text-[#F4F4F5] font-medium mb-1.5 flex items-center justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#A1A1AA]" aria-hidden="true" />
                  <span>密码</span>
                </span>
                <span className="text-xs text-[#A1A1AA]">至少 6 位字符</span>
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
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-[6px] border border-white/10 bg-[#0D0D10] text-[#F4F4F5] text-sm placeholder:text-[#A1A1AA]/70 focus:border-[#38BDF8] font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#F4F4F5] p-1.5 rounded-[4px] cursor-pointer"
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {!configured && (
              <p role="status" className="text-xs text-[#A1A1AA] bg-[#111114] p-2.5 rounded-[6px] border border-white/10">
                账户鉴权系统暂未就绪，请稍后访问。
              </p>
            )}

            {error && (
              <p role="alert" className="text-xs text-[#F43F5E] bg-[#F43F5E]/10 p-3 rounded-[6px] border border-[#F43F5E]/30">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!configured || busy}
              className="w-full min-h-[42px] mt-2 py-2.5 px-4 rounded-[6px] bg-[#F4F4F5] hover:bg-white text-[#09090B] font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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

            <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A1A1AA]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                <span>AI 记忆与持仓云端隔离</span>
              </span>
              <a href="/privacy" className="text-[#38BDF8] font-medium hover:underline">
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
