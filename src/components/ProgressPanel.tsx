"use client";

import { Activity, CheckCircle2, Circle, Loader2 } from "lucide-react";

interface ProgressPanelProps {
    currentQ: number;
    totalQs: number;
    activeStep: string;
    status: string;
    qDetails?: {
        text: string;
        searchQuery: string;
        videoTime: string;
        solutionTime: string;
        totalTime: string;
        charCount: string;
        anomaly: string;
    };
}

export default function ProgressPanel({ currentQ, totalQs, activeStep, status, qDetails }: ProgressPanelProps) {
    // Calculate percentage, maxing at 100%
    const percentage = totalQs > 0 ? Math.min(Math.round((currentQ / totalQs) * 100), 100) : 0;

    // Determine if it's currently running
    const isRunning = status === "Connecting..." || status.startsWith("Processing");
    const isComplete = status === "Complete";
    const isStopped = status === "Stopped";
    const isError = status === "Error";

    return (
        <div className="bg-neutral-900/60 backdrop-blur-md border border-neutral-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden">

            {/* Background Glow Effect */}
            {isRunning && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-linear-to-r from-transparent via-blue-500 to-transparent opacity-50 blur-sm animate-pulse" />
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">

                {/* Left Side: Text Progress */}
                <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        Pipeline Progress
                        {isComplete && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                        {isStopped && <Circle className="w-5 h-5 text-amber-500 fill-amber-500/20" />}
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                        {totalQs > 0
                            ? `Processing question ${currentQ} of ${totalQs}`
                            : "Waiting for pipeline to start..."}
                    </p>
                </div>

                {/* Right Side: Active Step Badge */}
                {isRunning && activeStep && (
                    <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-full shadow-inner">
                        <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                        <span className="text-blue-200 text-sm font-medium tracking-wide">{activeStep}</span>
                    </div>
                )}
            </div>

            {/* Progress Bar Track */}
            <div className="w-full bg-neutral-950/50 rounded-full h-4 mb-2 overflow-hidden border border-neutral-800 shadow-inner p-0.5">
                {/* Progress Bar Fill */}
                <div
                    className={`h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden ${isComplete ? 'bg-linear-to-r from-emerald-500 to-teal-400' :
                        isStopped ? 'bg-linear-to-r from-amber-600 to-orange-500' :
                            isError ? 'bg-linear-to-r from-red-600 to-rose-500' :
                                'bg-linear-to-r from-blue-600 to-indigo-500'
                        }`}
                    style={{ width: `${percentage}%` }}
                >
                    {/* Shimmer effect inside the running bar */}
                    {isRunning && (
                        <div className="absolute inset-0 w-full h-full bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
                    )}
                </div>
            </div>

            {/* Footer Stats */}
            <div className="flex justify-between items-center text-xs font-medium mt-3 text-neutral-500">
                <div className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    <span>{percentage}% Complete</span>
                </div>
                <span className={
                    isComplete ? "text-emerald-400" :
                        isStopped ? "text-amber-400" :
                            isError ? "text-red-400" : "text-blue-400"
                }>
                    {status}
                </span>
            </div>

            {/* Detailed Question Status Panel */}
            {qDetails?.text && (
                <div className="mt-6 pt-5 border-t border-neutral-800/60 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="bg-neutral-950/80 rounded-xl border border-neutral-800 p-4 relative overflow-hidden">

                        {/* Shimmer line if running on this question */}
                        {!qDetails.totalTime && isRunning && (
                            <div className="absolute top-0 left-0 w-full h-[2px] bg-linear-to-r from-transparent via-blue-500/50 to-transparent animate-[shimmer_2s_infinite] -translate-x-full" />
                        )}

                        <div className="text-neutral-300 text-sm font-medium mb-4 line-clamp-2 leading-relaxed" title={qDetails.text}>
                            <span className="text-neutral-500 mr-2 font-mono text-xs">Q:</span>
                            {qDetails.text}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {/* Query */}
                            <div className="col-span-2 md:col-span-5 flex items-center gap-2">
                                <span className="text-neutral-500 text-xs font-mono">Query:</span>
                                {qDetails.searchQuery ? (
                                    <code className="text-xs font-mono bg-blue-500/10 text-blue-300 px-2 py-1 rounded border border-blue-500/20 max-w-full overflow-hidden text-ellipsis whitespace-nowrap" title={qDetails.searchQuery}>
                                        {qDetails.searchQuery}
                                    </code>
                                ) : (
                                    <span className="text-neutral-600 text-xs italic">Pending...</span>
                                )}
                            </div>

                            {/* Video Search Time */}
                            <div className="flex flex-col gap-1 bg-neutral-900/50 p-2.5 rounded-lg border border-neutral-800/80">
                                <span className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Video Search</span>
                                <span className="text-neutral-300 text-sm font-mono">{qDetails.videoTime || "--"}</span>
                            </div>

                            {/* Solution Gen Time */}
                            <div className="flex flex-col gap-1 bg-neutral-900/50 p-2.5 rounded-lg border border-neutral-800/80">
                                <span className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Solution Gen</span>
                                <span className="text-neutral-300 text-sm font-mono">{qDetails.solutionTime || "--"}</span>
                            </div>

                            {/* Character Count */}
                            <div className="flex flex-col gap-1 bg-neutral-900/50 p-2.5 rounded-lg border border-neutral-800/80">
                                <span className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Generated Size</span>
                                <span className="text-neutral-300 text-sm font-mono">{qDetails.charCount || "--"}</span>
                            </div>

                            {/* Total Q Time */}
                            <div className="flex flex-col gap-1 bg-neutral-900/50 p-2.5 rounded-lg border border-neutral-800/80">
                                <span className="text-emerald-500/70 text-[10px] uppercase font-bold tracking-wider">Total Time</span>
                                <span className="text-emerald-400 text-sm font-mono font-medium">{qDetails.totalTime || "--"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
