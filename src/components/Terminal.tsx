"use client";

import { useEffect, useState, useRef } from "react";

interface TerminalProps {
  isProcessing: boolean;
  onFinish: () => void;
  onStatusUpdate: (status: string) => void;
  onProgressUpdate?: (currentQ: number, totalQs: number) => void;
  onStepUpdate?: (step: string) => void;
  onQDetailsUpdate?: (field: string, value: string) => void;
  onApiKeyUpdate?: (service: string, current: number, total: number, status: string) => void;
}

export default function Terminal({ isProcessing, onFinish, onStatusUpdate, onProgressUpdate, onStepUpdate, onQDetailsUpdate, onApiKeyUpdate }: TerminalProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const terminalContainerRef = useRef<HTMLDivElement>(null);

  const [apiKeys, setApiKeys] = useState<{ groq: { current: number, total: number }, youtube: { current: number, total: number } }>({
    groq: { current: 0, total: 0 },
    youtube: { current: 0, total: 0 }
  });

  // Smart auto-scroll: only scroll the terminal container, NOT the whole page.
  useEffect(() => {
    if (terminalContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = terminalContainerRef.current;
      // If we are close to the bottom, auto-scroll to the very bottom
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 150;
      if (isAtBottom) {
        terminalContainerRef.current.scrollTop = scrollHeight;
      }
    }
  }, [logs]);

  useEffect(() => {
    if (!isProcessing) return;

    // We start the SSE connection
    const eventSource = new EventSource(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/process`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // Handle backend JSON structured events
        if (data.type) {
          if (data.type === "progress" && onProgressUpdate) {
            onProgressUpdate(data.current_q, data.total_qs);
          } else if (data.type === "active_step" && onStepUpdate) {
            onStepUpdate(data.step);
          } else if (data.type === "q_details" && onQDetailsUpdate) {
            onQDetailsUpdate(data.field, data.value);
          } else if (data.type === "api_key") {
            setApiKeys(prev => ({
              ...prev,
              [data.service.toLowerCase()]: { current: data.current, total: data.total }
            }));
            if (onApiKeyUpdate) onApiKeyUpdate(data.service, data.current, data.total, data.status);
          } else if (data.type === "status") {
            onStatusUpdate(data.value);
            if (data.value === "Stopped" || data.value === "Complete") {
              eventSource.close();
              onFinish();
            }
          }
          return; // Don't print structured events to the terminal log
        }

        // Handle standard text events
        if (data.message === "[DONE]") {
          eventSource.close();
          onFinish();
        } else {
          // Ignore the repetitive connection messages from the backend
          if (data.message === "Connected to server stream...") return;

          setLogs((prev) => [...prev, data.message]);

          if (data.message.includes("Error") || data.message.includes("Failed") || data.message.includes("exhausted")) {
            onStatusUpdate("Error");
          } else if (data.message.includes("STARTING PROCESSING")) {
            onStatusUpdate("Processing");
          } else if (data.message.includes("PROCESSING COMPLETE")) {
            onStatusUpdate("Complete");
          } else if (data.message.includes("STOPPED BY USER")) {
            onStatusUpdate("Stopped");
          }
        }
      } catch (e) {
        console.error("Failed to parse SSE data:", event.data);
      }
    };

    eventSource.onerror = () => {
      // Backend was likely killed intentionally or disconnected.
      setLogs((prev) => [...prev, "⚠️ Connection to backend closed."]);
      onStatusUpdate("Stopped");
      eventSource.close();
      onFinish();
    };

    return () => {
      eventSource.close();
    };
  }, [isProcessing, onFinish, onStatusUpdate, onProgressUpdate, onStepUpdate, onQDetailsUpdate]);

  return (
    <div className="bg-neutral-950 border border-neutral-800 rounded-lg shadow-xl overflow-hidden flex flex-col h-[600px] w-full">
      <div className="bg-neutral-900 border-b border-neutral-800 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
          </div>
          <span className="text-xs font-mono text-neutral-400">Terminal</span>
          <div className="w-px h-3 bg-neutral-700 hidden md:block" />
          <div className="hidden md:flex items-center text-[10px] font-mono gap-3 text-neutral-500">
            {apiKeys.groq.total > 0 && (
              <span title="Active Groq API Key">
                Groq: Key <span className="text-neutral-300">{apiKeys.groq.current}</span> / {apiKeys.groq.total}
              </span>
            )}
            {apiKeys.youtube.total > 0 && (
              <span title="Active YouTube API Key">
                YouTube: Key <span className="text-neutral-300">{apiKeys.youtube.current}</span> / {apiKeys.youtube.total}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => setLogs([])}
          title="Clear Terminal"
          className="text-neutral-500 hover:text-neutral-300 transition-colors p-1 rounded-md hover:bg-neutral-800"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
        </button>
      </div>
      <div
        ref={terminalContainerRef}
        className="p-4 flex-1 overflow-y-auto font-mono text-xs md:text-sm leading-relaxed text-neutral-300 scroll-smooth"
      >
        {logs.length === 0 && !isProcessing && (
          <div className="text-neutral-600 italic">Waiting for process to start...</div>
        )}
        {logs.length === 0 && isProcessing && (
          <div className="text-blue-400 animate-pulse">Connecting to backend stream...</div>
        )}
        {logs.map((log, index) => {
          let color = "text-neutral-300";
          if (log.includes("Error") || log.includes("❌") || log.includes("⚠️") || log.includes("🛑") || log.includes("Failed")) {
            color = "text-red-400";
          } else if (log.includes("✅") || log.includes("Done") || log.includes("COMPLETE")) {
            color = "text-green-400";
          } else if (log.includes("STARTING") || log.includes("🚀") || log.includes("Step")) {
            color = "text-blue-400";
          } else if (log.includes("Warning") || log.includes("exhausted")) {
            color = "text-yellow-400";
          }
          return (
            <div key={index} className={`whitespace-pre-wrap ${color}`}>
              {log}
            </div>
          );
        })}
      </div>
    </div>
  );
}
