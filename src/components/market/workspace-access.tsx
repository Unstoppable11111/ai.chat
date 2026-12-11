"use client";

import { useState } from "react";
import { LockKeyhole, LogOut, User, KeyRound, ShieldCheck, ArrowRight, Eye, EyeOff, TrendingUp } from "lucide-react";

export function WorkspaceLogin({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="container-shell min-h-[78vh] flex items-center justify-center py-10">
      <div className="atelier-card w-full max-w-4xl overflow-hidden rounded-[28px] shadow-[var(--shadow-panel)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left 6 Cols: Sculpted Graphite Financial Discipline Panel */}
        <div className="atelier-stage lg:col-span-6 p-7 sm:p-10 text-[#F4F3EE] flex flex-col justify-between gap-8 border-0 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#8E94A2]">
              <TrendingUp className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              <span>Quant Research Desk</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
              A 股波段量化投研与实盘风控工作台
            </h1>
            <p className="text-sm leading-7 text-[#C3C7D0]">
              以规则约束取代情绪化追涨杀跌，登录后可同步管理个人实盘持仓风控、每日账本快照与 5 日轮动观察池。
            </p>
          </div>

          <dl className="divide-y divide-white/10 border-y border-white/10 text-xs sm:text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#8E94A2]">08:35 盘前计划</dt>
              <dd className="font-mono text-white">自动生成当日买卖纪律</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#8E94A2]">盘中情绪闸门</dt>
              <dd className="font-mono text-[#34D399]">5 分钟规则巡检放行</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#8E94A2]">数据安全隔离</dt>
              <dd className="font-mono text-white">多账号私有持仓隔离</dd>
            </div>
          </dl>
        </div>

        {/* Right 6 Cols: Clean Light Auth Form */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              {register ? "创建投研工作台账号" : "登录投研工作台"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] [text-wrap:balance]">
              使用您的账号同步三大策略推演与私有持仓账本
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
              账号登录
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
                <span className="text-[11px] text-[var(--text-muted)]">2–64 位字符</span>
              </label>
              <input
                type="text"
                autoComplete="username"
                placeholder="输入您的用户名或账号"
                required
                disabled={!configured || busy}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)] transition-colors font-mono"
              />
            </div>

            <div>
              <label className="block text-[var(--text-primary)] font-medium mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  密码
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">至少 6 位密码</span>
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
                  className="w-full pl-4 pr-10 py-2.5 rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-primary)] text-xs placeholder:text-[var(--text-muted)] focus:border-[var(--accent-tech)] transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1 cursor-pointer"
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!configured && (
              <p role="status" className="text-xs text-[var(--text-primary)] bg-[var(--surface-recessed)] p-2.5 rounded-[12px] border border-[var(--border-default)]">
                工作台账户鉴权系统暂未开放，请联系系统管理员。
              </p>
            )}

            {error && (
              <p role="alert" className="text-xs text-[var(--quant-up)] bg-[var(--quant-up)]/[0.06] p-3 rounded-[12px] border border-[var(--quant-up)]/25 animate-in fade-in duration-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!configured || busy}
              className="w-full mt-2 min-h-[42px] py-2.5 px-4 rounded-full bg-[var(--cta-primary-bg)] hover:opacity-90 text-[var(--cta-primary-fg)] font-semibold text-xs transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                私有持仓数据独立隔离存储
              </span>
              <a href="/privacy" className="text-[var(--text-primary)] font-medium hover:underline">
                隐私说明
              </a>
            </div>
          </form>
        </div>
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
        "text-xs font-medium px-3.5 py-1.5 rounded-full bg-[var(--surface-card)] hover:bg-[var(--quant-up)]/[0.06] text-[var(--text-secondary)] hover:text-[var(--quant-up)] border border-[var(--border-default)] hover:border-[var(--quant-up)]/30 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 group"
      }
    >
      <LogOut className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--quant-up)] transition-colors" />
      <span>{busy ? "正在退出..." : "退出工作台"}</span>
    </button>
  );
}
