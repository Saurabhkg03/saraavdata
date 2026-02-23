"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function OCRPrompt({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [passcode, setPasscode] = useState("");
    const [error, setError] = useState("");
    const [isValidating, setIsValidating] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const handleUnlock = async () => {
        setIsValidating(true);
        setError("");
        try {
            const res = await fetch("/api/auth/prompt", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ passcode })
            });

            if (res.ok) {
                setIsUnlocked(true);
            } else {
                setError("Incorrect passcode");
                setPasscode("");
            }
        } catch (err) {
            setError("Validation failed");
        } finally {
            setIsValidating(false);
        }
    };

    return (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg shadow-xl overflow-hidden flex flex-col h-[600px] w-full">
            <div className="bg-neutral-800 border-b border-neutral-700 px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-neutral-200">OCR Formatting Prompt</span>
                {isUnlocked && (
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-2 px-3 py-1.5 bg-neutral-700 hover:bg-neutral-600 text-neutral-200 text-xs font-medium rounded transition-colors"
                    >
                        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        {copied ? "Copied!" : "Copy to Clipboard"}
                    </button>
                )}
            </div>

            {!isUnlocked ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 bg-neutral-900/50 backdrop-blur-sm relative">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-md z-0" />
                    <div className="relative z-10 w-full max-w-xs flex flex-col gap-4 bg-neutral-900 border border-neutral-800 p-6 rounded-2xl shadow-2xl">
                        <div className="text-center">
                            <h3 className="text-lg font-bold text-white mb-1">Locked Prompt</h3>
                            <p className="text-xs text-neutral-400">Enter master passcode to view</p>
                        </div>
                        <input
                            type="password"
                            value={passcode}
                            onChange={(e) => {
                                setPasscode(e.target.value);
                                setError("");
                            }}
                            onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                            placeholder="••••••••"
                            className="w-full bg-neutral-950 border border-neutral-800 text-white rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-center tracking-[0.2em]"
                        />
                        {error && <p className="text-red-400 text-xs text-center">{error}</p>}
                        <button
                            onClick={handleUnlock}
                            disabled={isValidating || !passcode}
                            className="w-full bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            {isValidating ? "Verifying..." : "Unlock Prompt"}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="p-4 flex-1 overflow-y-auto">
                    <textarea
                        readOnly
                        value={text}
                        className="w-full h-full bg-transparent text-neutral-300 font-mono text-xs resize-none focus:outline-none"
                    />
                </div>
            )}
        </div>
    );
}
