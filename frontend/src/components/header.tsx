"use client";

import { useAuth } from "@/lib/auth-context";
import { LogOut, ExternalLink, ChevronDown, GitBranch, Sparkles } from "lucide-react";
import { useState } from "react";

export function Header() {
  const { user, loading, login, logout } = useAuth();
  const [showOptions, setShowOptions] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.04] bg-[#0a0a0b]/80 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-black font-bold text-xs tracking-tight">RX</span>
          </div>
          
            <h1 className="font-bold text-base tracking-tight text-white">RepoX</h1>
        
        </div>

        <div>
          {loading ? (
            <div className="w-20 h-8 bg-white/[0.04] rounded-lg animate-pulse" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setShowOptions(!showOptions)}
                className="flex items-center gap-2.5 hover:bg-white/[0.04] px-3 py-1.5 rounded-xl transition-all border border-transparent hover:border-white/[0.06] group"
              >
                <img
                  src={user.avatar_url}
                  alt={user.login}
                  className="w-6 h-6 rounded-full ring-2 ring-white/[0.08] group-hover:ring-emerald-500/30 transition-all"
                />
                <span className="text-sm font-medium text-zinc-300 hidden sm:block group-hover:text-white transition-colors">
                  {user.login}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
              </button>

              {showOptions && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowOptions(false)} />
                  <div className="absolute right-0 top-full mt-2 w-60 bg-[#18181b] border border-white/[0.06] rounded-2xl shadow-2xl z-20 overflow-hidden">
                    <div className="px-4 py-3 border-b border-white/[0.04]">
                      <p className="text-[11px] text-zinc-500 uppercase tracking-wider">Signed in as</p>
                      <p className="text-sm font-semibold text-white mt-0.5">{user.login}</p>
                    </div>
                    <a
                      href="https://github.com/logout"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-white/[0.03] transition-colors text-zinc-300"
                    >
                      <ExternalLink className="w-4 h-4 text-zinc-500" />
                      <div>
                        <p className="font-medium">Switch account</p>
                        <p className="text-[11px] text-zinc-500">Sign out of GitHub first</p>
                      </div>
                    </a>
                    <button
                      onClick={() => { setShowOptions(false); logout(); }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-red-500/5 transition-colors text-red-400"
                    >
                      <LogOut className="w-4 h-4" />
                      <div className="text-left">
                        <p className="font-medium">Sign out</p>
                        <p className="text-[11px] text-red-400/60">Disconnect from RepoX</p>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={login}
              className="flex items-center gap-2.5 px-4 py-2 bg-white/[0.03] hover:bg-white/[0.06] rounded-xl text-sm font-medium transition-all border border-white/[0.06] hover:border-white/[0.1] group"
            >
              <GitBranch className="w-4 h-4 text-zinc-400 group-hover:text-emerald-400 transition-colors" />
              <span className="text-zinc-300 group-hover:text-white transition-colors">Sign in</span>
              <Sparkles className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}