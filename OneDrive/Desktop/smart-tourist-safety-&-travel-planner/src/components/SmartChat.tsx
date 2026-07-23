import React, { useState, useEffect, useRef } from "react";
import { Send, Sparkles, AlertCircle, LifeBuoy, ArrowRight, Bot, User } from "lucide-react";
import { ChatMessage } from "../types";
import { motion, AnimatePresence } from "motion/react";

export default function SmartChat() {
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      text: "Hello! I am 'SafeTravel AI', your smart tourist monitor assistant. Ask me anything about local attractions, budget restaurants, or emergency precautions!",
      sender: "bot",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollBottom();
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: "u-" + Math.random().toString(36).substring(2, 9),
      text: inputText,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          history: messages
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to reach AI Core.");
      }

      const botMsg: ChatMessage = {
        id: "b-" + Math.random().toString(36).substring(2, 9),
        text: data.reply,
        sender: "bot",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: "err-" + Math.random().toString(36).substring(2, 9),
        text: "My neural transmitter encountered an anomaly. Please verify that your Gemini API Key is loaded or try again shortly in well-lit boundaries.",
        sender: "bot",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Quick emergency advice shortcuts
  const preFilledActions = [
    { label: "Emergency SOS Guideline", query: "Give me the emergency SOS instructions immediately." },
    { label: "Check Nearby Hospital Safety", query: "Where is the closest medical hospital and what precautions should I take?" },
    { label: "Safe Travel Rules for solo tourists", query: "What are the gold standard safety rules for a solo foreign traveler?" }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[80vh]">
      {/* Emergency Guidance Sidebar */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm flex-1 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-white mb-2 flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 text-amber-500 animate-spin" />
              AI Support Guides
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-xs leading-relaxed mb-6">
              SafeTravel AI is trained on municipal security maps, transit patterns, weather reports and emergency protocols.
            </p>

            <div className="space-y-3">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">Emergency Topic Shortcuts</span>
              {preFilledActions.map((act, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInputText(act.query);
                  }}
                  className="w-full text-left p-3 bg-stone-50 hover:bg-stone-100 dark:bg-stone-950 dark:hover:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-2xl text-xs text-stone-800 dark:text-stone-300 transition flex items-center justify-between group"
                >
                  <span className="truncate pr-2 font-medium">{act.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-stone-400 group-hover:text-amber-500 group-hover:translate-x-1 transition" />
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-amber-50/10 border border-amber-500/20 rounded-2xl flex gap-3 text-xs leading-relaxed text-stone-600 dark:text-stone-300 mt-6" id="ai-safety-notice-pnl">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0" />
            <div>
              <strong className="text-stone-800 dark:text-white block font-semibold mb-0.5">Critical Emergency Notice</strong>
              If you are in immediate threat, bypass the AI console and dial standard emergency responders (**112**) or locate nearest security personnel immediately.
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Chat Panel */}
      <div className="lg:col-span-8 flex flex-col h-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-sm overflow-hidden justify-between">
        <h3 className="text-sm font-semibold text-stone-950 dark:text-white pb-3 border-b border-stone-100 dark:border-stone-850 flex items-center gap-1.5 uppercase tracking-wider">
          <Bot className="h-4 w-4 text-blue-500" />
          Interactive SafeTravel AI Dispatcher
        </h3>

        {/* Scroll Container for Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-1 scroll-smooth custom-scroll" id="ai-messages-scroller" style={{ maxHeight: "calc(100% - 90px)" }}>
          {messages.map((msg) => {
            const isBot = msg.sender === "bot";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${
                  isBot ? "self-start" : "self-end ml-auto flex-row-reverse"
                }`}
              >
                <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                  isBot ? "bg-blue-100 text-blue-600" : "bg-gradient-to-tr from-stone-800 to-stone-900 text-white"
                }`}>
                  {isBot ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>

                <div className="flex flex-col gap-1">
                  <div className={`p-4 rounded-3xl text-xs leading-relaxed shadow-sm border ${
                    isBot 
                      ? "bg-stone-50 dark:bg-stone-950 text-stone-800 dark:text-stone-300 border-stone-150 dark:border-stone-850" 
                      : "bg-blue-600 border-blue-600 text-white"
                  }`}>
                    <p className="whitespace-pre-line font-sans">{msg.text}</p>
                  </div>
                  <span className={`text-[9px] text-stone-400 font-mono px-2 mt-0.5 ${
                    isBot ? "text-left" : "text-right"
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 max-w-[80%] self-start" id="ai-typing-indicator">
              <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0 animate-pulse">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="p-4 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-3xl text-stone-500 text-xs flex items-center gap-2">
                  <span className="flex gap-1 items-center py-1">
                    <span className="h-2 w-2 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                    <span className="h-2 w-2 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                    <span className="h-2 w-2 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                  </span>
                  <span className="font-medium">AI Agent analysis in alignment...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* TextInput form */}
        <form onSubmit={handleSendMessage} className="border-t border-stone-100 dark:border-stone-850 pt-4 flex gap-3" id="ai-chat-text-input-form">
          <input
            type="text"
            placeholder="Type your safety coordinates or travel query (e.g. Is Soho safe at 2 AM?)..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-3 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-850 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-stone-900 dark:text-white"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            aria-label="Send message"
            className="p-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-2xl cursor-pointer shadow transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
