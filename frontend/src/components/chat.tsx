"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, RefreshCw, Zap, GitBranch, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

type IndexStatus = "idle" | "cloning" | "done" | "error";

export function Chat() {
  const { user } = useAuth();
  const [repo, setRepo] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [indexStatus, setIndexStatus] = useState<IndexStatus>("idle");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleIndexRepo = async (repoValue: string) => {
    if (!user) {
      setMessages((prev) => [...prev, { role: "system", content: "Please sign in with GitHub to start analyzing repositories." }]);
      return;
    }

    const [owner, repoName] = repoValue.split("/");
    if (!owner || !repoName) return;

    setIndexStatus("cloning");

    try {
      const res = await fetch(`${API_URL}/api/chat/index`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ owner, repo: repoName }),
      });
      const data = await res.json();

      if (data.status === "success") {
        setIndexStatus("done");
        setMessages((prev) => [...prev, {
          role: "system",
          content: `${repoValue} is ready! Ask me about the code, commits, architecture — anything.`,
        }]);
      } else {
        setIndexStatus("error");
        setMessages((prev) => [...prev, { role: "system", content: `Failed to index: ${data.detail || "Unknown error"}` }]);
      }
    } catch {
      setIndexStatus("error");
      setMessages((prev) => [...prev, { role: "system", content: "Connection error. Is the backend running?" }]);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const repoMatch = input.trim().match(/^([\w.-]+)\/([\w.-]+)$/);
    if (repoMatch && !repo) {
      const repoValue = input.trim();
      setRepo(repoValue);
      setInput("");
      setMessages((prev) => [...prev, { role: "user", content: repoValue }]);
      await handleIndexRepo(repoValue);
      return;
    }

    if (!repo) {
      setMessages((prev) => [...prev, { role: "system", content: "Welcome to RepoX!\n\nEnter a GitHub repository to begin:\nowner/repo-name" }]);
      setInput("");
      return;
    }

    const [owner, repoName] = repo.split("/");
    const question = input;

    setMessages((prev) => [...prev, { role: "user", content: input }]);
    setInput("");
    setLoading(true);

    const assistantMessage: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMessage]);

    try {
      const res = await fetch(`${API_URL}/api/chat/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ owner, repo: repoName, question }),
      });

      if (!res.ok) {
        const error = await res.json();
        setMessages((prev) => { const u = [...prev]; u[u.length - 1] = { role: "system", content: error.detail || "Failed to get response" }; return u; });
        setLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          setMessages((prev) => {
            const u = [...prev];
            u[u.length - 1] = { ...u[u.length - 1], content: u[u.length - 1].content + decoder.decode(value, { stream: true }) };
            return u;
          });
        }
      }
    } catch {
      setMessages((prev) => { const u = [...prev]; u[u.length - 1] = { role: "system", content: "Connection error." }; return u; });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-mesh">
      {/* Repo badge */}
      {repo && (
        <div className="border-b border-white/[0.04] px-5 py-2.5 glass">
          <div className="max-w-3xl mx-auto flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-sm font-medium text-emerald-400">{repo}</span>
            <button
              onClick={() => { setRepo(""); setIndexStatus("idle"); setMessages([]); }}
              className="ml-auto p-1.5 text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.04] rounded-lg transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Indexing banner */}
      {indexStatus === "cloning" && (
        <div className="bg-emerald-500/[0.03] border-b border-emerald-500/[0.08] px-5 py-4">
          <div className="max-w-3xl mx-auto flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center animate-pulse-glow">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-300">Indexing repository...</p>
              <p className="text-xs text-emerald-400/40">Cloning, reading files, and creating embeddings</p>
            </div>
            <div className="ml-auto flex gap-1">
              <div className="w-1 h-4 rounded-full bg-emerald-500/60 animate-pulse" style={{ animationDelay: "0s" }} />
              <div className="w-1 h-4 rounded-full bg-emerald-500/60 animate-pulse" style={{ animationDelay: "0.2s" }} />
              <div className="w-1 h-4 rounded-full bg-emerald-500/60 animate-pulse" style={{ animationDelay: "0.4s" }} />
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-5 py-8 space-y-5">
          {/* Empty state */}
          
            {messages.length === 0 && (
            <div className="text-center py-24 animate-fade-in">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-6">
                <Zap className="w-7 h-7 text-emerald-400" />
              </div>

              <h2 className="text-xl font-semibold text-white mb-2">
                {user ? `Hey, ${user.login}` : "Welcome to RepoX"}
              </h2>
              
              <p className="text-sm text-zinc-500 mb-8 max-w-md mx-auto leading-relaxed">
                {user
                  ? "Enter any GitHub repo below and chat with its code, commits, and architecture."
                  : "Sign in with GitHub to start analyzing repositories."}
              </p>

              {user && (
                <div className="flex flex-wrap justify-center gap-3">
                  <div className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.02] border border-white/[0.04] rounded-xl text-xs text-zinc-400">
                    <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
                    Code & commits
                  </div>
                  <div className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.02] border border-white/[0.04] rounded-xl text-xs text-zinc-400">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    AI-powered search
                  </div>
                  <div className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.02] border border-white/[0.04] rounded-xl text-xs text-zinc-400">
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    Streaming responses
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Message list */}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}>
              <div
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-lg shadow-emerald-900/20"
                    : msg.role === "system"
                    ? "bg-white/[0.02] border border-white/[0.04] text-zinc-400"
                    : `bg-white/[0.02] border border-white/[0.04] text-zinc-200 message-content ${loading && i === messages.length - 1 ? "streaming-cursor" : ""}`
                }`}
              >
                {msg.content.split(/(\*\*.*?\*\*)/).map((part, j) =>
                  part.startsWith("**") && part.endsWith("**") ? (
                    <strong key={j} className="text-white font-semibold">{part.slice(2, -2)}</strong>
                  ) : (
                    <span key={j}>{part}</span>
                  )
                )}
              </div>
            </div>
          ))}

          {/* Thinking indicator */}
          {loading && messages[messages.length - 1]?.content === "" && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-white/[0.02] border border-white/[0.04] rounded-2xl px-5 py-3.5 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" />
                </div>
                <span className="text-xs text-zinc-600">Analyzing...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-white/[0.04] p-5">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3 items-end bg-white/[0.02] border border-white/[0.04] rounded-2xl p-2 focus-within:border-emerald-500/20 focus-within:bg-white/[0.03] transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={repo ? "Ask about this repository..." : "Enter a GitHub repo: owner/repo-name"}
              rows={1}
              className="flex-1 bg-transparent px-3 py-2 text-sm resize-none focus:outline-none placeholder:text-zinc-600 text-white"
              disabled={indexStatus === "cloning"}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-white/[0.04] disabled:text-zinc-700 rounded-xl transition-all shadow-lg shadow-emerald-900/20 active:scale-95 flex-shrink-0 group"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4 text-white group-disabled:text-zinc-700 transition-colors" />
              )}
            </button>
          </div>
          <p className="text-[10px] text-zinc-700 text-center mt-3">
            <Sparkles className="w-3 h-3 inline mr-1 text-emerald-600" />
            RepoX analyzes code & commits · AI responses may vary
          </p>
        </div>
      </div>
    </div>
  );
}