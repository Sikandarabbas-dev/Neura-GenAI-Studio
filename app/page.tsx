"use client";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
  role: "user" | "assistant";
  content: string;
  code?: string;
  isAnimated?: boolean;
}

const TypewriterText = ({
  text,
  onComplete,
  onUpdate,
}: {
  text: string;
  onComplete?: () => void;
  onUpdate?: () => void;
}) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
        if (onUpdate) onUpdate();
      }, 15);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, onComplete, onUpdate]);

  return (
    <div className="inline-block prose prose-invert prose-sm max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{displayedText}</ReactMarkdown>
      {index < text.length && (
        <span className="inline-block w-1 h-4 ml-1 bg-blue-500 animate-pulse align-middle"></span>
      )}
    </div>
  );
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [code, setCode] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"search" | "builder">("search");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const extractCode = (text: string) => {
    const match = text.match(/```(?:html)?\s*([\s\S]*?)```/i);
    if (match) {
      return match[1].trim();
    }
    if (text.includes("<html") || text.includes("<!DOCTYPE")) {
      return text.trim();
    }
    return null;
  };

  const cleanText = (text: string) => {
    return text.replace(/```(?:html)?\s*([\s\S]*?)```/gi, "").trim();
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    const userMsg: Message = { role: "user", content: prompt };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt("");
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, mode }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const extractedCode = extractCode(data.text);
      const textOnly = cleanText(data.text);

      const assistantMsg: Message = {
        role: "assistant",
        content:
          textOnly ||
          (extractedCode
            ? "I've generated the code for you."
            : "Here is your response."),
        code: extractedCode || undefined,
        isAnimated: true,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (extractedCode && mode === "builder") {
        setCode(extractedCode);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (iframeRef.current && code) {
      const iframe = iframeRef.current;
      // Using srcdoc for better script execution and isolation
      iframe.srcdoc = code;
    }
  }, [code]);

  return (
    <div className="flex h-screen bg-black text-white font-sans overflow-hidden selection:bg-blue-500/30">
      {/* Sidebar - Chat Interface */}
      <div
        className={`border-r border-white/5 flex flex-col bg-[#050505] shadow-2xl relative z-10 transition-all duration-500 ease-in-out ${
          mode === "search"
            ? "w-full max-w-4xl mx-auto border-l border-white/5"
            : "w-[400px]"
        }`}
      >
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/50 backdrop-blur-xl">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              GIU Web Studio
            </h1>
            <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-[0.3em] font-medium">
              Premium Builder
            </p>
          </div>
          <button
            onClick={() => {
              setMessages([]);
              setCode("");
            }}
            className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-full transition-all"
            title="Clear Chat"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>

        {/* Mode Selector */}
        <div className="px-6 py-4 border-b border-white/5 bg-black/30">
          <div className="flex p-1 bg-white/[0.03] rounded-2xl border border-white/5">
            <button
              onClick={() => setMode("search")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-[11px] font-semibold uppercase tracking-wider rounded-xl transition-all ${
                mode === "search"
                  ? "bg-white/10 text-white shadow-xl ring-1 ring-white/10"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              Search
            </button>
            <button
              onClick={() => setMode("builder")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-[11px] font-semibold uppercase tracking-wider rounded-xl transition-all ${
                mode === "builder"
                  ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                />
              </svg>
              Builder
            </button>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-black/20">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              {mode === "search" ? (
                <>
                  <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">
                    What can I help you{" "}
                    <span className="text-blue-500">ship</span> today?
                  </h2>
                  <p className="text-gray-500 text-lg max-w-lg mx-auto leading-relaxed">
                    Ask me anything or switch to Builder mode to generate
                    premium, GIU-signature websites.
                  </p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 shadow-2xl shadow-blue-500/20 mx-auto">
                    <svg
                      className="w-8 h-8 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    GIU Signature Designs
                  </h3>
                  <p className="text-sm text-gray-500 font-medium leading-relaxed">
                    Describe your vision. GIU-crafted magic awaits.
                  </p>
                </>
              )}
            </div>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] p-4 rounded-2xl text-[13px] leading-relaxed ${
                  msg.role === "user"
                    ? "bg-white text-black font-medium rounded-tr-none shadow-xl"
                    : "bg-white/[0.03] text-gray-200 rounded-tl-none border border-white/5 backdrop-blur-sm"
                }`}
              >
                {msg.role === "assistant" && msg.isAnimated ? (
                  <TypewriterText
                    text={msg.content}
                    onUpdate={scrollToBottom}
                  />
                ) : (
                  <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-headings:mb-2 prose-headings:mt-4">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                )}
                {msg.code && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-400">
                    <div className="w-1 h-1 bg-blue-400 rounded-full animate-ping"></div>
                    System: Magic Applied
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-800 border border-gray-700 p-4 rounded-2xl rounded-tl-none flex flex-col gap-3 max-w-[85%]">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                  <span className="text-xs font-medium text-blue-400 animate-pulse">
                    GIU preparing magic for you...
                  </span>
                </div>
                <div className="h-1.5 w-full bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 animate-loading-bar"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-black border-t border-white/5">
          <div className="relative group">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
              placeholder="Describe your vision..."
              className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-5 pr-14 text-[13px] text-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 outline-none transition-all resize-none max-h-40 placeholder:text-gray-600 group-hover:border-white/10"
              rows={3}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className={`absolute right-3 bottom-3 p-2.5 rounded-xl transition-all ${
                isLoading || !prompt.trim()
                  ? "text-gray-700"
                  : "text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/20 active:scale-95"
              }`}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </button>
          </div>
          {error && (
            <p className="mt-3 text-[10px] text-red-500 font-bold uppercase tracking-widest text-center">
              {error}
            </p>
          )}
        </div>
      </div>

      {/* Main Content - Preview */}
      <div
        className={`flex flex-col bg-black relative transition-all duration-500 ease-in-out ${
          mode === "search"
            ? "w-0 opacity-0 invisible"
            : "flex-1 opacity-100 visible"
        }`}
      >
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-black/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-6">
            <div className="flex gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-white/5 border border-white/10"></div>
            </div>
            <div className="h-4 w-px bg-white/10"></div>
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500">
              Live Engine Preview
            </span>
          </div>
          <div className="flex items-center gap-4">
            {code && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(code);
                  alert("Magic copied!");
                }}
                className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] bg-white text-black px-5 py-2.5 rounded-full hover:bg-gray-200 transition-all active:scale-95 shadow-xl shadow-white/5"
              >
                Copy Source
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 relative bg-black">
          {!code && !isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600 p-12 text-center">
              <div className="w-24 h-24 bg-white/[0.02] rounded-[2.5rem] flex items-center justify-center mb-8 border border-white/5 shadow-inner">
                <svg
                  className="w-10 h-10 text-gray-800"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight mb-3">
                Engine Standby
              </h2>
              <p className="max-w-sm text-sm text-gray-500 font-medium leading-relaxed">
                Your premium design will materialize here. Describe your vision
                in the studio sidebar.
              </p>
            </div>
          )}

          {isLoading && (
            <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] z-30 animate-shimmer"></div>
          )}

          <div
            className={`w-full h-full transition-all duration-1000 ease-in-out ${code ? "opacity-100 scale-100" : "opacity-0 scale-[0.98]"}`}
          >
            <iframe
              ref={iframeRef}
              className="w-full h-full bg-white rounded-none"
              title="Preview"
              sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
            />
          </div>
        </main>
      </div>
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #222;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #333;
        }
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        @keyframes loading-bar {
          0% {
            width: 0%;
          }
          50% {
            width: 70%;
          }
          100% {
            width: 100%;
          }
        }
        .animate-loading-bar {
          animation: loading-bar 2s infinite ease-in-out;
        }
        .animate-shimmer {
          background-size: 200% 100%;
          animation: shimmer 2s infinite linear;
        }
      `}</style>
    </div>
  );
}
