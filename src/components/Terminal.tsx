"use client";

import { useEffect, useState, useRef } from "react";

interface TerminalProps {
  isProcessing: boolean;
  onFinish: () => void;
  onStatusUpdate: (status: string) => void;
}

export default function Terminal({ isProcessing, onFinish, onStatusUpdate }: TerminalProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  useEffect(() => {
    if (!isProcessing) return;

    // We start the SSE connection
    const eventSource = new EventSource(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/process`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.message === "[DONE]") {
          eventSource.close();
          onFinish();
        } else {
          setLogs((prev) => [...prev, data.message]);
          
          if (data.message.includes("Error") || data.message.includes("Failed") || data.message.includes("exhausted")) {
            onStatusUpdate("Error");
          } else if (data.message.includes("STARTING PROCESSING")) {
            onStatusUpdate("Processing");
          } else if (data.message.includes("PROCESSING COMPLETE")) {
            onStatusUpdate("Complete");
          }
        }
      } catch (e) {
        console.error("Failed to parse SSE data:", event.data);
      }
    };

    eventSource.onerror = (err) => {
      console.error("EventSource failed:", err);
      eventSource.close();
      onFinish();
    };

    return () => {
      eventSource.close();
    };
  }, [isProcessing, onFinish, onStatusUpdate]);

  return (
    <div className="bg-neutral-950 border border-neutral-800 rounded-lg shadow-xl overflow-hidden flex flex-col h-[600px] w-full">
      <div className="bg-neutral-900 border-b border-neutral-800 px-4 py-2 flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
        </div>
        <span className="text-xs font-mono text-neutral-400 ml-2">Terminal</span>
      </div>
      <div className="p-4 flex-1 overflow-y-auto font-mono text-xs md:text-sm leading-relaxed text-neutral-300">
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
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
