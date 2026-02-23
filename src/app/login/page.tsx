"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
    const [passcode, setPasscode] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ passcode }),
            });

            if (res.ok) {
                // Successful login, middleware will now allow access to /
                router.push("/");
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.message || "Invalid passcode");
            }
        } catch (err) {
            setError("An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center bg-neutral-950 px-4 relative overflow-hidden">
            {/* Premium Background Gradients */}
            <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-900/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-900/20 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                <div className="bg-neutral-900/60 backdrop-blur-xl border border-neutral-800 p-8 rounded-2xl shadow-2xl">
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 bg-neutral-800/80 rounded-2xl flex items-center justify-center border border-neutral-700 shadow-inner mb-4">
                            <LockKeyhole className="w-8 h-8 text-blue-400" />
                        </div>
                        <h1 className="text-2xl font-bold text-white tracking-tight">Access Dashboard</h1>
                        <p className="text-neutral-400 text-sm mt-2 text-center">
                            Please enter the master passcode to access the automated data pipeline.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <input
                                type="password"
                                value={passcode}
                                onChange={(e) => setPasscode(e.target.value)}
                                placeholder="Enter Passcode..."
                                className="w-full bg-neutral-950/50 border border-neutral-700 rounded-xl px-4 py-3.5 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all text-center tracking-widest text-lg font-mono"
                                required
                            />
                        </div>

                        {error && (
                            <div className="text-red-400 text-sm font-medium text-center bg-red-500/10 py-2 rounded-lg border border-red-500/20">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading || !passcode}
                            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center shadow-lg shadow-blue-900/20 hover:shadow-blue-900/40 relative group overflow-hidden"
                        >
                            <div className="absolute inset-0 w-full h-full bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <span className="flex items-center gap-2">
                                    Unlock <ArrowRight className="w-4 h-4" />
                                </span>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-neutral-600 mt-6 font-medium">
                    Secured by Next.js Edge Middleware
                </p>
            </div>
        </main>
    );
}
