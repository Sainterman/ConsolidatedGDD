import React, { useState } from "react";
import { Copy, Download, Edit3, Eye, FileJson, Check, AlertCircle, RefreshCw, Save } from "lucide-react";

interface GddViewerProps {
  markdown: string;
  setMarkdown: (md: string) => void;
  onGenerateBacklog: () => void;
  isGeneratingBacklog: boolean;
  hasTasks: boolean;
}

export default function GddViewer({
  markdown,
  setMarkdown,
  onGenerateBacklog,
  isGeneratingBacklog,
  hasTasks,
}: GddViewerProps) {
  const [activeTab, setActiveTab] = useState<"preview" | "raw">("preview");
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedPath, setSavedPath] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleSaveToWorkspace = async () => {
    if (!markdown) return;
    setIsSaving(true);
    setSavedPath(null);
    try {
      const response = await fetch("/api/save-gdd", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ markdown }),
      });
      if (response.ok) {
        const data = await response.json();
        setSavedPath(data.path);
        setTimeout(() => setSavedPath(null), 3000);
      } else {
        alert("Failed to save GDD to workspace.");
      }
    } catch (err) {
      console.error("Failed to save GDD:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "VERTICAL_SLICE_GDD.md");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Custom high-performance Markdown parser to generate beautiful styled JSX
  const renderMarkdown = (rawText: string) => {
    if (!rawText) return <p className="text-slate-500 italic text-xs">No GDD content generated yet. Put your scattered docs on the left and click Consolidate!</p>;

    const lines = rawText.split("\n");
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];

    return lines.map((line, idx) => {
      // Code block handling
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          inCodeBlock = false;
          const content = codeBlockContent.join("\n");
          codeBlockContent = [];
          return (
            <pre key={idx} className="bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs rounded-lg p-3 my-3 overflow-x-auto">
              <code>{content}</code>
            </pre>
          );
        } else {
          inCodeBlock = true;
          return null;
        }
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return null;
      }

      const trimmedLine = line.trim();

      // Heading 1
      if (trimmedLine.startsWith("# ")) {
        const title = trimmedLine.replace("# ", "");
        return (
          <h1 key={idx} className="text-xl font-bold text-emerald-400 mt-6 mb-3 border-b border-slate-800 pb-1.5 flex items-center gap-2">
            {parseInlineStyles(title)}
          </h1>
        );
      }

      // Heading 2
      if (trimmedLine.startsWith("## ")) {
        const title = trimmedLine.replace("## ", "");
        return (
          <h2 key={idx} className="text-base font-semibold text-slate-100 mt-4 mb-2 flex items-center gap-2">
            {parseInlineStyles(title)}
          </h2>
        );
      }

      // Heading 3
      if (trimmedLine.startsWith("### ")) {
        const title = trimmedLine.replace("### ", "");
        return (
          <h3 key={idx} className="text-sm font-medium text-slate-300 mt-3 mb-1.5">
            {parseInlineStyles(title)}
          </h3>
        );
      }

      // Blockquotes
      if (trimmedLine.startsWith("> ")) {
        const quote = trimmedLine.replace("> ", "");
        return (
          <blockquote key={idx} className="border-l-4 border-emerald-500 bg-slate-900/40 text-slate-300 italic text-xs p-3 my-3 rounded-r-lg">
            {parseInlineStyles(quote)}
          </blockquote>
        );
      }

      // Bullet points
      if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
        const content = trimmedLine.substring(2);
        return (
          <ul key={idx} className="list-disc pl-5 my-1.5 text-xs text-slate-300 leading-relaxed">
            <li>{parseInlineStyles(content)}</li>
          </ul>
        );
      }

      // Numbered lists
      const numberedMatch = trimmedLine.match(/^(\d+)\.\s(.*)/);
      if (numberedMatch) {
        const num = numberedMatch[1];
        const content = numberedMatch[2];
        return (
          <ol key={idx} className="list-decimal pl-5 my-1.5 text-xs text-slate-300 leading-relaxed">
            <li value={parseInt(num)}>{parseInlineStyles(content)}</li>
          </ol>
        );
      }

      // Empty space
      if (trimmedLine === "") {
        return <div key={idx} className="h-2" />;
      }

      // Standard paragraph text
      return (
        <p key={idx} className="text-xs text-slate-300 leading-relaxed mb-2.5">
          {parseInlineStyles(line)}
        </p>
      );
    });
  };

  // Inline formatting helper (Bolds, Italics, Code)
  const parseInlineStyles = (text: string) => {
    const parts = [];
    let currentText = text;

    // Helper regexes for **bold**, *italic*, `code`
    const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/;

    while (currentText) {
      const match = currentText.match(regex);
      if (!match) {
        parts.push(currentText);
        break;
      }

      const matchIndex = match.index || 0;
      if (matchIndex > 0) {
        parts.push(currentText.substring(0, matchIndex));
      }

      const matchedStr = match[0];
      if (matchedStr.startsWith("**") && matchedStr.endsWith("**")) {
        parts.push(
          <strong key={matchedStr + matchIndex} className="font-semibold text-slate-100">
            {matchedStr.slice(2, -2)}
          </strong>
        );
      } else if (matchedStr.startsWith("*") && matchedStr.endsWith("*")) {
        parts.push(
          <em key={matchedStr + matchIndex} className="italic text-slate-200">
            {matchedStr.slice(1, -1)}
          </em>
        );
      } else if (matchedStr.startsWith("`") && matchedStr.endsWith("`")) {
        parts.push(
          <code key={matchedStr + matchIndex} className="bg-slate-900 px-1.5 py-0.5 rounded font-mono text-[10px] text-emerald-300 border border-slate-800">
            {matchedStr.slice(1, -1)}
          </code>
        );
      }

      currentText = currentText.substring(matchIndex + matchedStr.length);
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div id="gdd-viewer-container" className="bg-slate-950 border border-slate-800 rounded-2xl flex flex-col h-[650px] overflow-hidden shadow-lg">
      <div className="bg-slate-900 border-b border-slate-800 px-5 py-3 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === "preview"
                ? "bg-emerald-600 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            GDD Preview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("raw")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === "raw"
                ? "bg-emerald-600 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Raw Markdown
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveToWorkspace}
            disabled={!markdown || isSaving}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 disabled:opacity-30 disabled:hover:bg-slate-900 text-emerald-400 font-medium rounded-lg text-xs transition-colors border border-emerald-500/30"
            title="Save directly to your workspace as Consolidated_GDD.md"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                <span>Saving...</span>
              </>
            ) : savedPath ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span className="text-emerald-300">Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5 text-emerald-400" />
                <span>Save to Workspace</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!markdown}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
            title="Copy GDD to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!markdown}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
            title="Download GDD.md file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-slate-800">
        {activeTab === "preview" ? (
          <div className="prose prose-invert max-w-none text-slate-300">
            {markdown ? (
              renderMarkdown(markdown)
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800 text-slate-500">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-slate-300 font-semibold text-sm">GDD is Currently Empty</h4>
                  <p className="text-slate-500 text-xs mt-1 max-w-sm">
                    Fill out the raw documents on the left, set your focus target, and click the Consolidate button above to synthesize your GDD!
                  </p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="# Write or edit your Game Design Document (GDD) in Markdown format here..."
            className="w-full h-full bg-slate-950 border-0 resize-none text-slate-300 text-xs font-mono focus:outline-none focus:ring-0 leading-relaxed"
          />
        )}
      </div>

      {markdown && (
        <div className="bg-slate-900 border-t border-slate-800 p-4 flex items-center justify-between flex-wrap gap-3">
          <div className="text-[11px] text-slate-400">
            💡 GDD generated. Ready to commit to <strong className="text-slate-200 font-mono">docs/GDD.md</strong> in your Github repo.
          </div>
          <button
            id="extract-backlog-btn"
            type="button"
            onClick={onGenerateBacklog}
            disabled={isGeneratingBacklog}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold rounded-lg text-xs transition-colors cursor-pointer shadow-md"
          >
            {isGeneratingBacklog ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-950" />
                <span>Extracting Backlog...</span>
              </>
            ) : (
              <>
                <FileJson className="w-3.5 h-3.5 text-slate-950" />
                <span>{hasTasks ? "Re-Extract VS Backlog Board" : "Extract VS Backlog Board"}</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
