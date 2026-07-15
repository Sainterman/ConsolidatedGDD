import React, { useState } from "react";
import { BacklogTask, TaskStatus } from "../types";
import { Plus, Trash2, ArrowLeft, ArrowRight, ShieldCheck, Gamepad2, Info, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BacklogBoardProps {
  tasks: BacklogTask[];
  setTasks: React.Dispatch<React.SetStateAction<BacklogTask[]>>;
}

export default function BacklogBoard({ tasks, setTasks }: BacklogBoardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskSection, setNewTaskSection] = useState("Gameplay Mechanics");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskSlice, setNewTaskSlice] = useState("");

  const moveTask = (id: string, currentStatus: TaskStatus, direction: "prev" | "next") => {
    const statuses: TaskStatus[] = ["todo", "in_progress", "done"];
    const currentIndex = statuses.indexOf(currentStatus);
    let nextIndex = currentIndex + (direction === "next" ? 1 : -1);

    if (nextIndex >= 0 && nextIndex < statuses.length) {
      const nextStatus = statuses[nextIndex];
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
      );
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: BacklogTask = {
      id: `task-${Date.now()}`,
      title: newTaskTitle,
      section: newTaskSection,
      description: newTaskDesc || "No technical description provided.",
      sliceTarget: newTaskSlice || "Important step for Vertical Slice completeness.",
      status: "todo",
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskSlice("");
    setShowAddForm(false);
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Progress metrics
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const progressPercent = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const renderTaskColumn = (status: TaskStatus, title: string, accentColor: string, hoverColor: string) => {
    const filteredTasks = tasks.filter((t) => t.status === status);

    return (
      <div className="flex-1 min-w-[280px] bg-slate-950/60 border border-slate-900 rounded-xl flex flex-col h-[520px]">
        <div className="p-3 bg-slate-900/60 border-b border-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${accentColor}`} />
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">{title}</h4>
          </div>
          <span className="px-2 py-0.5 bg-slate-800 text-[10px] text-slate-400 font-semibold rounded-full font-mono">
            {filteredTasks.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800">
          <AnimatePresence initial={false}>
            {filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900/40 border border-slate-800/80 hover:border-slate-800 rounded-lg p-3.5 space-y-2.5 relative group"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 bg-slate-850 text-slate-300 border border-slate-800 text-[9px] font-medium rounded-full font-mono uppercase">
                    {task.section}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    className="p-1 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove Task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h5 className="text-xs font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors">
                    {task.title}
                  </h5>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                {task.sliceTarget && (
                  <div className="bg-emerald-950/20 border border-emerald-900/30 rounded p-2 text-[10px] text-slate-300 leading-relaxed flex items-start gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-emerald-400">Vertical Slice Rule: </strong>
                      {task.sliceTarget}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-800/50">
                  {status !== "todo" && (
                    <button
                      type="button"
                      onClick={() => moveTask(task.id, status, "prev")}
                      className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded transition-colors"
                      title="Move back"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                  )}
                  {status !== "done" && (
                    <button
                      type="button"
                      onClick={() => moveTask(task.id, status, "next")}
                      className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded transition-colors"
                      title="Move forward"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                  {status === "done" && (
                    <span className="text-[9px] text-emerald-500 flex items-center gap-0.5 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Complete
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredTasks.length === 0 && (
            <div className="text-center py-10 border border-dashed border-slate-900 rounded-lg">
              <p className="text-slate-600 text-[10px]">No tasks in this stage.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div id="backlog-board-container" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800/80 rounded-xl p-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Gamepad2 className="w-4.5 h-4.5 text-emerald-400" />
            Vertical Slice Development Board
          </h3>
          <p className="text-slate-400 text-xs">
            A simplified Scrum board designed specifically to keep game mechanics tightly bounded.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-[10px] text-slate-400 font-medium">VS Completion Status</div>
            <div className="text-lg font-bold text-emerald-400 font-mono">{progressPercent}%</div>
          </div>
          <div className="w-32 bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-medium rounded-lg text-xs transition-colors border border-slate-700 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {showAddForm ? "Cancel New Task" : "Add Custom Task"}
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddTask}
            className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-4 overflow-hidden shadow-md"
          >
            <h4 className="text-xs font-semibold text-slate-300">Create New Backlog Task</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-medium">Task Title *</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Implement Jump Gravity Adjuster"
                  required
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded p-2 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-medium">Section</label>
                <select
                  value={newTaskSection}
                  onChange={(e) => setNewTaskSection(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded p-2 focus:outline-none focus:border-emerald-500"
                >
                  <option>Gameplay Mechanics</option>
                  <option>Technical Systems</option>
                  <option>Assets & Level Design</option>
                  <option>UI & Game Loop</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-medium">Technical Description</label>
                <textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="What specifically needs coding/building? (Keep it high-fidelity but short)"
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded p-2 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-medium">Vertical Slice Rule (Simplification Target)</label>
                <textarea
                  value={newTaskSlice}
                  onChange={(e) => setNewTaskSlice(e.target.value)}
                  placeholder="How can we build this rapidly for the prototype and skip final-polish bloat?"
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded p-2 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 rounded text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold rounded text-xs transition-colors"
              >
                Add Task
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="flex flex-col lg:flex-row gap-5 overflow-x-auto pb-4">
        {renderTaskColumn("todo", "To Do (VS Backlog)", "bg-slate-500", "hover:bg-slate-400")}
        {renderTaskColumn("in_progress", "In Progress", "bg-amber-500", "hover:bg-amber-400")}
        {renderTaskColumn("done", "Done / Verified", "bg-emerald-500", "hover:bg-emerald-400")}
      </div>

      <div className="bg-slate-900/20 border border-slate-800/80 rounded-xl p-4 text-[11px] text-slate-400 flex items-start gap-2">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p>
          💡 <strong>Production Tip:</strong> When moving a task to <span className="text-emerald-400">Done</span>, test it directly inside a greybox sandbox scene first. In professional game design, mechanics are verified for "fun-factor" and collision bugs before any visual assets, animations, or story hooks are attached!
        </p>
      </div>
    </div>
  );
}
