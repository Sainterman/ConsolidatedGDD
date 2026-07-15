import React from "react";
import { BookOpen, FolderTree, GitBranch, Terminal, ShieldAlert, CheckCircle } from "lucide-react";

export default function GuidancePanel() {
  return (
    <div id="guidance-panel" className="space-y-6">
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <BookOpen className="w-4.5 h-4.5 text-emerald-400" />
          The Vertical Slice Playbook
        </h3>
        <p className="text-slate-300 text-xs leading-relaxed">
          Transitioning to full-time game development is incredibly exciting, but the #1 reason indie projects fail is <strong>Scope Creep</strong>. AI assistants will happily write complex specifications for features you won't need for 2 years. To build a successful <strong>Vertical Slice (VS)</strong>, you must ruthlessly protect your timeline.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5" />
              What to INCLUDE in your VS
            </h4>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-500 font-bold">•</span>
                <span><strong>The Core Hook (USP):</strong> The one unique thing that makes your game stand out. If it is a time-rewind mechanic, the rewind must feel pristine.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-500 font-bold">•</span>
                <span><strong>Game Feel & Polish:</strong> Add robust screen shake, hit pause, and particle triggers to the main movement and attacks. This makes the demo feel "completed."</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-500 font-bold">•</span>
                <span><strong>1 Brief Level:</strong> A 3-to-5 minute playable block with a clear win/loss condition.</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              What to EXCLUDE (Stub / Skip)
            </h4>
            <ul className="space-y-2 text-[11px] text-slate-300">
              <li className="flex items-start gap-1.5">
                <span className="text-rose-500 font-bold">•</span>
                <span><strong>Meta Systems:</strong> Crafting recipes, extensive skill trees, base building, global options menus, and achievements.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-500 font-bold">•</span>
                <span><strong>Relational Backends:</strong> Do not build complex multiplayer servers, cloud logins, or microservices. Use offline local/mock states.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-500 font-bold">•</span>
                <span><strong>Asset Overload:</strong> Skip final modeling or animation cycles. Use greyboxes, capsules, and free placeholder asset packages.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-5">
        <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <FolderTree className="w-4.5 h-4.5 text-emerald-400" />
          Structuring Your Single Source of Truth (SSOT)
        </h3>
        <p className="text-slate-300 text-xs leading-relaxed">
          To maintain absolute control over your project and ensure any future AI interaction remains strictly bounded, structure your GitHub private repository folders using this clean, industry-standard layout:
        </p>

        <div className="bg-slate-900 rounded-lg p-4 font-mono text-xs text-slate-300 border border-slate-850 space-y-1 overflow-x-auto">
          <div>my-awesome-videogame/ <span className="text-slate-500"># Main Git Root</span></div>
          <div>├── .github/ <span className="text-slate-500"># Action workflows, issue templates</span></div>
          <div>├── docs/ <span className="text-slate-500"># 📂 CENTRALIZED KNOWLEDGE DIRECTORY</span></div>
          <div className="text-emerald-400 font-semibold">│   ├── GDD.md <span className="text-slate-500"># &lt;-- Your consolidated Game Design Doc</span></div>
          <div>│   └── ARCHITECTURE.md <span className="text-slate-500"># Clean systems spec (skip long over-engineered files)</span></div>
          <div>├── assets/ <span className="text-slate-500"># Raw source files (Blender, Photoshop, Audacity)</span></div>
          <div>├── project/ <span className="text-slate-500"># Unity, Unreal, or Godot project files</span></div>
          <div>└── README.md <span className="text-slate-500"># Brief overview, setup instructions, links to docs/GDD.md</span></div>
        </div>

        <div className="space-y-4 pt-2">
          <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <GitBranch className="w-4 h-4 text-emerald-400" />
            GitHub Best Practices for Indie Developers:
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-300 block">1. The README.md is the Gatekeeper</span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Your primary repo <code className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-emerald-300">README.md</code> should strictly contain a high-level game pitch, engine version, installation instructions, and a quick hyperlink list to your <code className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-emerald-300">docs/GDD.md</code>. Never let raw brainstorm logs accumulate in your main repository root.
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-300 block">2. Branch Protection for Mechanics</span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Develop each backlog task in its own feature branch (e.g. <code className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-emerald-300">feature/player-jump</code>). Only merge to your <code className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-emerald-300">main</code> or <code className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-emerald-300">develop</code> branch once the mechanic is completely bug-free in the test greybox.
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-300 block">3. One GDD to Rule Them All</span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Whenever you interact with a chat-based AI in the future, copy/paste the relevant section of your consolidated <code className="bg-slate-900 px-1 py-0.5 rounded text-[10px] text-emerald-300">GDD.md</code> as the absolute truth. Tell the AI: <em>"This is my current GDD. Do not suggest features outside this scope. Help me implement ONLY task X from my backlog."</em>
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-300 block">4. Commit Early, Commit Often</span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Commit your code in atomic steps. If you spend 4 hours tweaking jump jump curves, commit that step before moving to character sprite layers. It makes rolling back physics bugs effortless.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
