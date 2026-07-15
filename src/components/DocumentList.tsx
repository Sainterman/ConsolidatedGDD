import React, { useState } from "react";
import { ScatterDoc } from "../types";
import { FileText, Plus, Trash2, HelpCircle, AlertCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DocumentListProps {
  documents: ScatterDoc[];
  setDocuments: React.Dispatch<React.SetStateAction<ScatterDoc[]>>;
  onConsolidate: (targetFocus: string, customDirectives: string) => void;
  isConsolidating: boolean;
  consolidationStep: string;
}

export default function DocumentList({
  documents,
  setDocuments,
  onConsolidate,
  isConsolidating,
  consolidationStep,
}: DocumentListProps) {
  const [targetFocus, setTargetFocus] = useState("Combat & Time-Rewind Mechanic Feel");
  const [customDirectives, setCustomDirectives] = useState(
    "We have decided to build this as a 2D action game to keep scope manageable for a solo developer."
  );



  const addDocument = () => {
    const newDoc: ScatterDoc = {
      id: `doc-${Date.now()}`,
      title: `Draft Document ${documents.length + 1}`,
      content: "",
    };
    setDocuments([...documents, newDoc]);
  };

  const updateDoc = (id: string, key: "title" | "content", value: string) => {
    setDocuments((prev) => prev.map((doc) => (doc.id === id ? { ...doc, [key]: value } : doc)));
  };

  const deleteDoc = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const handleConsolidateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConsolidate(targetFocus, customDirectives);
  };

  return (
    <div id="document-list-container" className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-emerald-400" />
          The Strategy: Consolidating Scattered AI Suggestions
        </h3>
        <p className="text-slate-300 text-xs leading-relaxed">
          AI chat-bots often suggest infinite scopes (base-building, multiplayer, photorealism) depending on what you ask. To establish a <strong>Single Source of Truth</strong>, paste all your raw specs below, choose your vertical slice focus, and let the model strip the bloat to generate a clean, laser-focused Game Design Document (GDD) and VS development backlog.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            Raw Scattered Documents ({documents.length})
          </h2>
          <button
            id="add-doc-btn"
            type="button"
            onClick={addDocument}
            disabled={isConsolidating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-emerald-400 font-medium rounded-lg text-xs transition-colors border border-slate-700"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Draft Doc
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 max-h-[420px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {documents.map((doc) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 relative group space-y-3"
              >
                <div className="flex items-center justify-between">
                  <input
                    type="text"
                    value={doc.title}
                    onChange={(e) => updateDoc(doc.id, "title", e.target.value)}
                    disabled={isConsolidating}
                    placeholder="Document title (e.g. Combat Spec)"
                    className="bg-transparent text-slate-100 font-medium text-sm focus:outline-none focus:border-emerald-500 border-b border-transparent pb-0.5 w-3/4"
                  />
                  <button
                    type="button"
                    onClick={() => deleteDoc(doc.id)}
                    disabled={isConsolidating || documents.length <= 1}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition-colors disabled:opacity-30"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  value={doc.content}
                  onChange={(e) => updateDoc(doc.id, "content", e.target.value)}
                  disabled={isConsolidating}
                  rows={4}
                  placeholder="Paste raw spec draft, backlog list, or ChatGPT conversation outputs here..."
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 leading-relaxed font-mono"
                />
              </motion.div>
            ))}
          </AnimatePresence>

          {documents.length === 0 && (
            <div className="text-center py-8 border border-dashed border-slate-800 rounded-xl">
              <p className="text-slate-500 text-sm">No documents added. Click 'Add Draft Doc' to begin.</p>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleConsolidateSubmit} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-200">Consolidation Options</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-slate-400 text-xs font-medium flex items-center gap-1.5">
              Target Vertical Slice Focus
              <span className="text-[10px] text-slate-500">(Crucial USP)</span>
            </label>
            <input
              type="text"
              value={targetFocus}
              onChange={(e) => setTargetFocus(e.target.value)}
              disabled={isConsolidating}
              placeholder="e.g. Fluid movement & main rewind puzzle feel"
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-400 text-xs font-medium flex items-center gap-1.5">
              Custom Directives / Hard Constraints
            </label>
            <input
              type="text"
              value={customDirectives}
              onChange={(e) => setCustomDirectives(e.target.value)}
              disabled={isConsolidating}
              placeholder="e.g. Keep it strictly 2D stylized pixel-art, skip co-op"
              className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>

        <button
          id="consolidate-btn"
          type="submit"
          disabled={isConsolidating || documents.some(doc => !doc.content.trim())}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          {isConsolidating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
              <span>{consolidationStep}...</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 text-slate-950" />
              <span>Consolidate into Single Source GDD</span>
            </>
          )}
        </button>

        {documents.some(doc => !doc.content.trim()) && (
          <p className="text-amber-400 text-[10px] flex items-center gap-1 justify-center">
            <AlertCircle className="w-3.5 h-3.5" />
            Please make sure all draft documents have content before consolidating.
          </p>
        )}
      </form>
    </div>
  );
}
