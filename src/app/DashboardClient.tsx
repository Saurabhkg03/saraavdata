"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Terminal from "@/components/Terminal";
import OCRPrompt from "@/components/OCRPrompt";
import StatusIndicator from "@/components/StatusIndicator";
import ProgressPanel from "@/components/ProgressPanel";
import { Play, Square, Upload, FileJson, Download, LogOut, Loader2, OctagonPause } from "lucide-react";

export default function DashboardClient({ promptText }: { promptText: string }) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [status, setStatus] = useState("Idle");

    // Progress State
    const [currentQ, setCurrentQ] = useState(0);
    const [totalQs, setTotalQs] = useState(0);
    const [activeStep, setActiveStep] = useState("");

    // Detailed Question State
    const [qDetails, setQDetails] = useState({
        text: "",
        searchQuery: "",
        videoTime: "",
        solutionTime: "",
        totalTime: "",
        charCount: "",
        anomaly: ""
    });

    // File Upload State
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const router = useRouter();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
    };

    const startProcessing = async () => {
        if (!selectedFile) {
            alert("Please upload a JSON file first!");
            return;
        }

        setIsUploading(true);
        setStatus("Uploading File...");

        try {
            // 1. Upload File
            const formData = new FormData();
            formData.append("file", selectedFile);

            const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/upload`, {
                method: "POST",
                body: formData,
            });

            if (!uploadRes.ok) throw new Error("Upload Failed");

            // 2. Reset Progress State & Start Processing Stream
            setCurrentQ(0);
            setTotalQs(0);
            setActiveStep("Initializing...");
            setQDetails({ text: "", searchQuery: "", videoTime: "", solutionTime: "", totalTime: "", charCount: "", anomaly: "" });

            setIsProcessing(true);
            setStatus("Connecting...");
        } catch (err) {
            setStatus("Error");
            alert("Failed to upload file to backend. Is the backend running?");
        } finally {
            setIsUploading(false);
        }
    };

    const handleFinish = () => {
        setIsProcessing(false);
        if (status !== "Error") {
            setStatus("Complete");
        }
    };

    const handleDownload = () => {
        const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        window.location.href = `${backendUrl}/api/download`;
    };

    const handleStop = async () => {
        setStatus("Stopping...");
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/stop`, {
                method: "POST"
            });
        } catch (error) {
            console.error("Failed to stop process.", error);
        }
    };

    const handleQDetailsUpdate = (field: string, value: string) => {
        setQDetails(prev => {
            // Re-initialize details if we get a new question text
            if (field === "text" && prev.text !== value) {
                return { text: value, searchQuery: "", videoTime: "", solutionTime: "", totalTime: "", charCount: "", anomaly: "" };
            }
            return { ...prev, [field]: value };
        });
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header and Controls Row */}
            <div className="flex flex-col md:flex-row items-center justify-between bg-neutral-900/40 backdrop-blur-md border border-neutral-800/60 p-5 rounded-2xl shadow-xl">
                <StatusIndicator status={status} />

                <div className="flex items-center gap-4 mt-4 md:mt-0">

                    {/* File Upload Button */}
                    <input
                        type="file"
                        accept=".json"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isProcessing}
                        className="flex items-center gap-2 px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-sm font-medium transition-colors border border-neutral-700"
                    >
                        {selectedFile ? <FileJson className="w-4 h-4 text-emerald-400" /> : <Upload className="w-4 h-4" />}
                        {selectedFile ? selectedFile.name : "Select JSON Input"}
                    </button>

                    {/* Action Button */}
                    {!isProcessing ? (
                        <button
                            onClick={startProcessing}
                            disabled={isUploading || !selectedFile}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all shadow-lg ${!selectedFile
                                ? "bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700"
                                : "bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-900/30 hover:shadow-blue-500/40 hover:-translate-y-0.5"
                                }`}
                        >
                            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                            {isUploading ? "Uploading..." : "Start Pipeline"}
                        </button>
                    ) : (
                        <button
                            onClick={handleStop}
                            disabled={status === "Stopping..."}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all shadow-lg bg-red-600 hover:bg-red-500 text-white shadow-red-900/40 hover:shadow-red-500/50 hover:-translate-y-0.5 disabled:bg-neutral-800 disabled:text-neutral-500"
                        >
                            <OctagonPause className="w-4 h-4" />
                            {status === "Stopping..." ? "Halting..." : "Stop Execution"}
                        </button>
                    )}

                    {/* Download Button */}
                    {status === "Complete" && (
                        <button
                            onClick={handleDownload}
                            className="flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-emerald-900/30 hover:shadow-emerald-500/40 animate-in fade-in zoom-in duration-300"
                        >
                            <Download className="w-4 h-4" />
                            Download Result
                        </button>
                    )}

                    <div className="w-px h-8 bg-neutral-800 mx-2 hidden md:block" />

                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center p-2.5 bg-neutral-900 hover:bg-red-500/10 text-neutral-400 hover:text-red-400 rounded-xl transition-colors"
                        title="Log Out"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Grids */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 flex flex-col gap-6">
                    {/* Visual Progress Panel (Shows if there's progress or running) */}
                    {(isProcessing || totalQs > 0 || status === "Complete" || status === "Stopped") && (
                        <ProgressPanel
                            currentQ={currentQ}
                            totalQs={totalQs}
                            activeStep={activeStep}
                            status={status}
                            qDetails={qDetails}
                        />
                    )}

                    <Terminal
                        isProcessing={isProcessing}
                        onFinish={handleFinish}
                        onStatusUpdate={setStatus}
                        onProgressUpdate={(q, t) => { setCurrentQ(q); setTotalQs(t); }}
                        onStepUpdate={setActiveStep}
                        onQDetailsUpdate={handleQDetailsUpdate}
                    />
                </div>
                <div className="lg:col-span-1 h-full">
                    <OCRPrompt text={promptText} />
                </div>
            </div>
        </div>
    );
}
