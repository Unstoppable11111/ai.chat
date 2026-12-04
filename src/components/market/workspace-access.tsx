"use client";

import { useState } from "react";
import { LockKeyhole, LogOut, User, KeyRound, ShieldCheck, Sparkles, ArrowRight, Eye, EyeOff } from "lucide-react";

export function WorkspaceLogin({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="min-h-[82vh] flex items-center justify-center p-4 relative overflow-hidden bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <div className="w-full max-w-md rounded-[16px] bg-[var(--surface-card)] border border-[var(--border-default)] border-t-[3px] border-t-[var(--accent-tech)] p-6 sm:p-8 shadow-[var(--shadow-panel)] relative z-10 space-y-6">
        {/* 顶部系统标识 */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] bg-[var(--surface-recessed)] border border-[var(--border-default)] text-[var(--accent-tech)] text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CHEN TECH STUDIO · 量化投研终端</span>
          </div>
          <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
            {register ? "创建量化投研账号" : "登录投研工作台"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            登录后即可同步查看三大公有策略实盘推演与管理个人专属持仓
          </p>
        </div>

        {/* 登录 / 注册 模式快速切换分段器 */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--surface-recessed)] border border-[var(--border-default)] text-xs">
          <button
            type="button"
            onClick={() => {
              setRegister(false);
              setError("");
            }}
            className={`py-2 rounded-lg font-semibold transition-all cursor-pointer ${
              !register
                ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            账号登录
          </button>
          <button
            type="button"
            onClick={() => {
              setRegister(true);
              setError("");
            }}
            className={`py-2 rounded-lg font-semibold transition-all cursor-pointer ${
              register
                ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            快速注册
          </button>
        </div>

        <form
          className="space-y-4 text-xs"
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            try {
              const response = await fetch("/api-workspace-session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  username,
                  email: username,
                  password,
                  action: register ? "register" : "login",
                }),
              });
              const data = await response.json();
              if (!response.ok) throw new Error(data.error || "登录验证失败");
              setPassword("");
              window.location.assign("/market");
            } catch (err) {
              setError(err instanceof Error ? err.message : "请求处理失败");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div>
            <label className="block text-[var(--text-primary)] font-medium mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                账号 / 用户名
              </span>
              <span className="text-[10px] text-[var(--text-secondary)]">2–64 位字符</span>
            </label>
            <input
              type="text"
              autoComplete="username"
              placeholder="输入您的用户名或账号"
              required
              disabled={!configured || busy}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-primary)] text-xs placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[#38BDF8] focus:bg-[var(--surface-card)] focus:border-[var(--border-hover)] focus:ring-1 focus:ring-[var(--border-subtle)]/15 transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-[var(--text-primary)] font-medium mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                密码
              </span>
              <span className="text-[10px] text-[var(--text-secondary)]">仅需 6 位密码（无需复杂字符）</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                minLength={6}
                maxLength={128}
                placeholder="输入至少 6 位密码"
                autoComplete={register ? "new-password" : "current-password"}
                required
                disabled={!configured || busy}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--surface-recessed)] text-[var(--text-primary)] text-xs placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[#38BDF8] focus:bg-[var(--surface-card)] focus:border-[var(--border-hover)] focus:ring-1 focus:ring-[var(--border-subtle)]/15 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors p-1 cursor-pointer"
                aria-label={showPassword ? "隐藏密码" : "显示密码"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!configured && (
            <p role="status" className="text-xs text-[var(--text-primary)] bg-[var(--surface-recessed)] p-2.5 rounded-xl border border-[var(--border-default)]">
              工作台账户鉴权系统暂未开放，请联系系统管理员。
            </p>
          )}

          {error && (
            <p role="alert" className="text-xs text-[var(--quant-up)] bg-[var(--quant-up)]/[0.06] p-3 rounded-xl border border-[var(--quant-up)]/25 animate-in fade-in duration-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!configured || busy}
            className="w-full mt-2 py-2.5 px-4 rounded-[8px] bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] font-semibold text-xs transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {busy ? (
              <span>正在安全验证中...</span>
            ) : register ? (
              <>
                <span>立即注册并登录</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <LockKeyhole className="w-3.5 h-3.5" />
                <span>安全登录工作台</span>
              </>
            )}
          </button>

          {/* 隐私与安全信任提示 */}
          <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              私有持仓数据独立隔离存储
            </span>
            <a href="/privacy" className="text-[var(--text-primary)] font-medium hover:underline">
              隐私安全说明
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}

export function WorkspaceLogout({ className }: { className?: string }) {
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={busy}
      title="安全退出当前量化工作台账号"
      onClick={async () => {
        setBusy(true);
        try {
          await fetch("/api-workspace-session", { method: "DELETE" });
        } finally {
          window.location.assign("/market");
        }
      }}
      className={
        className ||
        "text-xs font-medium px-3.5 py-1.5 rounded-xl bg-[var(--surface-card)] hover:bg-[var(--quant-up)]/[0.06] text-[var(--text-secondary)] hover:text-[var(--quant-up)] border border-[var(--border-default)] hover:border-[var(--quant-up)]/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50 group"
      }
    >
      <LogOut className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--quant-up)] transition-colors" />
      <span>{busy ? "正在退出..." : "退出工作台"}</span>
    </button>
  );
}
