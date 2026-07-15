import React, { useState } from "react";
import { ScatterDoc, BacklogTask } from "./types";
import { initialScatterDocs, initialBacklogTasks } from "./data/initialData";
import DocumentList from "./components/DocumentList";
import GddViewer from "./components/GddViewer";
import BacklogBoard from "./components/BacklogBoard";
import GuidancePanel from "./components/GuidancePanel";
import { FileText, ClipboardList, BookOpen, Sparkles, RefreshCw, Layers, Terminal, AlertCircle } from "lucide-react";

export default function App() {
  const [documents, setDocuments] = useState<ScatterDoc[]>(initialScatterDocs);
  const [tasks, setTasks] = useState<BacklogTask[]>(initialBacklogTasks);
  const [markdown, setMarkdown] = useState<string>("");
  const [isConsolidating, setIsConsolidating] = useState(false);
  const [consolidationStep, setConsolidationStep] = useState("Initializing");
  const [isGeneratingBacklog, setIsGeneratingBacklog] = useState(false);
  const [activeTab, setActiveTab] = useState<"consolidate" | "backlog" | "guide">("consolidate");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>("gemini-3.5-flash");

  React.useEffect(() => {
    const fetchWorkspaceDocs = async () => {
      try {
        const response = await fetch("/api/workspace-docs");
        if (response.ok) {
          const data = await response.json();
          if (data.documents && data.documents.length > 0) {
            setDocuments(data.documents);
          }
        }
      } catch (err) {
        console.error("Failed to load workspace documents:", err);
      }
    };
    fetchWorkspaceDocs();
  }, []);

  // Trigger consolidation on the server side
  const handleConsolidate = async (targetFocus: string, customDirectives: string) => {
    setIsConsolidating(true);
    setErrorMsg(null);
    setConsolidationStep("Reviewing documents");

    // Dynamic steps for beautiful visual feedback
    const stepIntervals = [
      { step: "Deduplicating overlapping specs", delay: 1500 },
      { step: "Pruning features out-of-scope for Vertical Slice", delay: 3000 },
      { step: "Structuring systems architecture & data paths", delay: 4500 },
    ];

    const timers = stepIntervals.map(({ step, delay }) =>
      setTimeout(() => setConsolidationStep(step), delay)
    );

    try {
      const response = await fetch("/api/consolidate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          documents,
          targetFocus,
          customDirectives,
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to consolidate documents.");
      }

      const data = await response.json();
      setMarkdown(data.markdown);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred during consolidation. Please try again.");
    } finally {
      timers.forEach(clearTimeout);
      setIsConsolidating(false);
    }
  };

  // Trigger backlog task generation on the server side
  const handleGenerateBacklog = async () => {
    if (!markdown) return;

    setIsGeneratingBacklog(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/suggest-backlog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gddMarkdown: markdown,
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate VS backlog.");
      }

      const data = await response.json();
      if (data.tasks && Array.isArray(data.tasks)) {
        // Prepend status to generated tasks
        const formattedTasks: BacklogTask[] = data.tasks.map((t: any, idx: number) => ({
          id: `task-gen-${Date.now()}-${idx}`,
          title: t.title || "Untitled Task",
          section: t.section || "Gameplay Mechanics",
          description: t.description || "No description provided.",
          sliceTarget: t.sliceTarget || "Critical step.",
          status: "todo",
        }));

        setTasks(formattedTasks);
        setActiveTab("backlog"); // Redirect to backlog tab immediately
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred during backlog extraction.");
    } finally {
      setIsGeneratingBacklog(false);
    }
  };

  return (
    <div id="main-app" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Top Console Bar */}
      <div className="bg-slate-900 border-b border-slate-800/80 px-4 py-1.5 text-center text-[10px] font-mono text-slate-400 tracking-wider flex items-center justify-center gap-2">
        <Terminal className="w-3.5 h-3.5 text-emerald-400" />
        <span>CONSOLIDATOR CORE ENGINE // ENVIRONMENT STATUS: STABLE</span>
      </div>

      {/* Main Header */}
      <header className="border-b border-slate-900 bg-slate-950 px-6 py-5 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="bg-emerald-950 border border-emerald-500/30 text-emerald-400 p-1.5 rounded-lg">
                <Layers className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100">
                Game GDD & Vertical Slice Consolidator
              </h1>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Consolidate scattered specs, strip bloated AI recommendations, and lock down a realistic, high-fidelity backlog for your videogame's Vertical Slice.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Model Selector */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 py-1.5 flex flex-col justify-center min-w-[200px]">
              <span className="block text-[10px] uppercase font-mono text-slate-500 font-semibold text-left">LLM Model Engine</span>
              <select
                id="model-selector"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-transparent text-xs font-bold text-emerald-400 font-mono focus:outline-none cursor-pointer mt-0.5"
              >
                <option value="gemini-3.5-flash" className="bg-slate-950 text-slate-300">gemini-3.5-flash (Default)</option>
                <option value="gemini-2.5-flash" className="bg-slate-950 text-slate-300">gemini-2.5-flash (Robust)</option>
                <option value="gemini-1.5-flash" className="bg-slate-950 text-slate-300">gemini-1.5-flash (Fast)</option>
                <option value="gemini-1.5-pro" className="bg-slate-950 text-slate-300">gemini-1.5-pro (Analytical)</option>
              </select>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-4 py-2 text-center">
              <span className="block text-[10px] uppercase font-mono text-slate-500 font-semibold">Specs Loaded</span>
              <span className="text-sm font-bold text-slate-200 font-mono">{documents.length}</span>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-4 py-2 text-center">
              <span className="block text-[10px] uppercase font-mono text-slate-500 font-semibold">VS Backlog</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">{tasks.length}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Error Alert Bar */}
      {errorMsg && (
        <div className="max-w-7xl mx-auto w-full px-6 pt-4">
          <div className="bg-rose-950/20 border border-rose-900/50 rounded-xl p-4 flex items-start gap-3 text-xs text-rose-300">
            <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="font-semibold text-rose-200">Processing Error:</strong>
              <p>{errorMsg}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigator */}
      <nav className="max-w-7xl mx-auto w-full px-6 pt-5">
        <div className="flex border-b border-slate-900 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("consolidate")}
            className={`pb-3 text-xs font-semibold tracking-wide transition-all border-b-2 flex items-center gap-2 px-1 ${
              activeTab === "consolidate"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Consolidate Specs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("backlog")}
            className={`pb-3 text-xs font-semibold tracking-wide transition-all border-b-2 flex items-center gap-2 px-1 ${
              activeTab === "backlog"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Vertical Slice Backlog
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className={`pb-3 text-xs font-semibold tracking-wide transition-all border-b-2 flex items-center gap-2 px-1 ${
              activeTab === "guide"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Scoping Guide
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 overflow-hidden">
        {activeTab === "consolidate" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <DocumentList
                documents={documents}
                setDocuments={setDocuments}
                onConsolidate={handleConsolidate}
                isConsolidating={isConsolidating}
                consolidationStep={consolidationStep}
              />
            </div>
            <div className="lg:col-span-7">
              <GddViewer
                markdown={markdown}
                setMarkdown={setMarkdown}
                onGenerateBacklog={handleGenerateBacklog}
                isGeneratingBacklog={isGeneratingBacklog}
                hasTasks={tasks.length > 0}
              />
            </div>
          </div>
        )}

        {activeTab === "backlog" && (
          <div className="animate-fade-in">
            <BacklogBoard tasks={tasks} setTasks={setTasks} />
          </div>
        )}

        {activeTab === "guide" && (
          <div className="animate-fade-in">
            <GuidancePanel />
          </div>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-5 text-center text-[11px] text-slate-500">
        <p className="max-w-2xl mx-auto px-6">
          "The first 90% of the code accounts for the first 90% of the development time. The remaining 10% of the code accounts for the other 90% of the development time." — Tom Cargill. Track your scope tightly!
        </p>
      </footer>
    </div>
  );
}
