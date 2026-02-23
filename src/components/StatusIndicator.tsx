import { TerminalSquare, Clock, CheckCircle2, AlertCircle } from "lucide-react";

interface StatusIndicatorProps {
    status: string; // Idle, Processing, Complete, Error
}

export default function StatusIndicator({ status }: StatusIndicatorProps) {
    let bgColor = "bg-neutral-800 border-neutral-700";
    let textColor = "text-neutral-400";
    let Icon = TerminalSquare;

    if (status === "Processing") {
        bgColor = "bg-blue-900/30 border-blue-800/50";
        textColor = "text-blue-400";
        Icon = Clock;
    } else if (status === "Complete") {
        bgColor = "bg-green-900/30 border-green-800/50";
        textColor = "text-green-400";
        Icon = CheckCircle2;
    } else if (status === "Error") {
        bgColor = "bg-red-900/30 border-red-800/50";
        textColor = "text-red-400";
        Icon = AlertCircle;
    }

    return (
        <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${bgColor} shadow-sm transition-colors`}>
            <Icon className={`w-5 h-5 ${textColor} ${status === 'Processing' ? 'animate-pulse' : ''}`} />
            <div className="flex flex-col">
                <span className="text-xs uppercase font-semibold text-neutral-500 tracking-wider">Pipeline Status</span>
                <span className={`text-sm font-medium ${textColor}`}>{status}</span>
            </div>
        </div>
    );
}
