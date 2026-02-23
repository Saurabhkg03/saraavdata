"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function OCRPrompt({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg shadow-xl overflow-hidden flex flex-col h-[600px] w-full">
            <div className="bg-neutral-800 border-b border-neutral-700 px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-neutral-200">OCR Formatting Prompt</span>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-3 py-1.5 bg-neutral-700 hover:bg-neutral-600 text-neutral-200 text-xs font-medium rounded transition-colors"
                >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied!" : "Copy to Clipboard"}
                </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto">
                <textarea
                    readOnly
                    value={text}
                    className="w-full h-full bg-transparent text-neutral-300 font-mono text-sm resize-none focus:outline-none"
                />
            </div>
        </div>
    );
}
