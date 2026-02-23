import fs from "fs";
import path from "path";
import DashboardClient from "./DashboardClient";

export default function Home() {
  // Read the prompt file from the parent directory
  let promptText = "Could not load promptfile.";
  try {
    const promptPath = "e:/code/Saraavdata/promptforgemini4.txt";
    promptText = fs.readFileSync(promptPath, "utf-8");
  } catch (error) {
    console.error("Failed to read prompt file:", error);
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Autotagger Pipeline</h1>
          <p className="text-neutral-400">Real-time processing dashboard for exam questions</p>
        </div>

        <DashboardClient promptText={promptText} />
      </div>
    </main>
  );
}
