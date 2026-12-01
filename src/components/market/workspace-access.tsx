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
    <div className="min-h-[85vh] flex items-center justify-center p-4 pt-24 relative overflow-hidden bg-[#0D0D10] text-[#F4F4F5]">
      {/* 柔和雾绿与冷灰氛围背景 */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[350px] bg-[#18181C] blur-[110px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md rounded-3xl bg-[#111114] border border-white/10 border-t-4 border-t-[#38BDF8] p-7 sm:p-8 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.14)] relative z-10 space-y-6 animate-in fade-in zoom-in-95 duration-300">
        {/* 顶部系统标识 */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18181C] border border-white/15 text-[#F4F4F5] text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#F4F4F5]" />
            CHEN TECH STUDIO · 量化投研终端
          </div>
          <h1 className="text-2xl font-black text-[#F4F4F5] tracking-tight">
            {register ? "创建量化投研账号" : "登录投研工作台"}
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            登录后即可同步查看三大公有策略实盘推演与管理个人专属持仓
          </p>
        </div>

        {/* 登录 / 注册 模式快速切换分段器 */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#0D0D10] border border-white/10 text-xs">
          <button
            type="button"
            onClick={() => {
              setRegister(false);
              setError("");
            }}
            className={`py-2 rounded-lg font-semibold transition-all cursor-pointer ${
              !register
                ? "bg-[#18181C] text-[#F4F4F5] shadow-sm"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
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
                ? "bg-[#18181C] text-[#F4F4F5] shadow-sm"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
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
            <label className="block text-[#F4F4F5] font-medium mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#A1A1AA]" />
                账号 / 用户名
              </span>
              <span className="text-[10px] text-[#A1A1AA]">2–64 位字符</span>
            </label>
            <input
              type="text"
              autoComplete="username"
              placeholder="输入您的用户名或账号"
              required
              disabled={!configured || busy}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-[#0D0D10] text-[#F4F4F5] text-xs placeholder:text-[#A1A1AA] focus-visible:outline-2 focus-visible:outline-[#38BDF8] focus:bg-[#111114] focus:border-white/20 focus:ring-1 focus:ring-[#0A0A0A]/15 transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-[#F4F4F5] font-medium mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#A1A1AA]" />
                密码
              </span>
              <span className="text-[10px] text-[#A1A1AA]">仅需 6 位密码（无需复杂字符）</span>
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
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-white/10 bg-[#0D0D10] text-[#F4F4F5] text-xs placeholder:text-[#A1A1AA] focus-visible:outline-2 focus-visible:outline-[#38BDF8] focus:bg-[#111114] focus:border-white/20 focus:ring-1 focus:ring-[#0A0A0A]/15 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors p-1 cursor-pointer"
                aria-label={showPassword ? "隐藏密码" : "显示密码"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!configured && (
            <p role="status" className="text-xs text-[#D4D4D8] bg-[#0D0D10] p-2.5 rounded-xl border border-white/10">
              工作台账户鉴权系统暂未开放，请联系系统管理员。
            </p>
          )}

          {error && (
            <p role="alert" className="text-xs text-[#F43F5E] bg-[#F43F5E]/[0.06] p-3 rounded-xl border border-[#F43F5E]/25 animate-in fade-in duration-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!configured || busy}
            className="w-full mt-2 py-3 px-4 rounded-xl bg-[#18181C] hover:bg-[#222228] text-[#F4F4F5] font-bold text-xs shadow-[0_8px_20px_rgba(0,0,0,0.22)] border border-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {busy ? (
              <span>正在安全验证中...</span>
            ) : register ? (
              <>
                <span>立即注册并登录</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F4F4F5]" />
              </>
            ) : (
              <>
                <LockKeyhole className="w-3.5 h-3.5 text-[#F4F4F5]" />
                <span>安全登录工作台</span>
              </>
            )}
          </button>

          {/* 隐私与安全信任提示 */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-[#A1A1AA]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#A1A1AA]" />
              私有持仓数据独立隔离存储
            </span>
            <a href="/privacy" className="text-[#F4F4F5] font-medium hover:underline">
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
        "text-xs font-medium px-3.5 py-1.5 rounded-xl bg-[#111114] hover:bg-[#F43F5E]/[0.06] text-[#A1A1AA] hover:text-[#F43F5E] border border-white/10 hover:border-[#F43F5E]/30 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50 group"
      }
    >
      <LogOut className="w-3.5 h-3.5 text-[#A1A1AA] group-hover:text-[#F43F5E] transition-colors" />
      <span>{busy ? "正在退出..." : "退出工作台"}</span>
    </button>
  );
}
