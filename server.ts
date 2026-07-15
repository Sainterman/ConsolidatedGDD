import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini client using server-side key
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const EXCLUDED_DIRS = new Set([
  "node_modules",
  "dist",
  "src",
  "assets",
  "public",
  "build",
  ".git",
  ".github",
  ".vscode",
  ".idea"
]);

// Helper function to scan design directories recursively
async function scanDirectory(dir: string): Promise<{ title: string; content: string; id: string }[]> {
  let results: { title: string; content: string; id: string }[] = [];
  if (!fs.existsSync(dir)) return results;
  const list = await fs.promises.readdir(dir, { withFileTypes: true });
  for (const file of list) {
    const fullPath = path.join(dir, file.name);
    
    // Skip hidden files/directories and excluded folders
    if (file.name.startsWith(".") || EXCLUDED_DIRS.has(file.name)) {
      continue;
    }

    if (file.isDirectory()) {
      const subResults = await scanDirectory(fullPath);
      results = results.concat(subResults);
    } else if (file.isFile() && (file.name.endsWith(".md") || file.name.endsWith(".txt"))) {
      try {
        const content = await fs.promises.readFile(fullPath, "utf-8");
        // Get relative path for clean display title, like "Game_Design/Combat_Philosophy_v2.md"
        const relativePath = path.relative(process.cwd(), fullPath);
        results.push({
          id: `fs-${relativePath.replace(/\\/g, "-")}`,
          title: relativePath.replace(/\\/g, "/"),
          content: content
        });
      } catch (err) {
        console.error(`Error reading file ${fullPath}:`, err);
      }
    }
  }
  return results;
}

// Endpoint to fetch active workspace files from 8 design folders
app.get("/api/workspace-docs", async (req, res) => {
  try {
    const docs = await scanDirectory(process.cwd());
    res.json({ documents: docs });
  } catch (error: any) {
    console.error("Error scanning workspace docs:", error);
    res.status(500).json({ error: error.message || "An error occurred scanning workspace." });
  }
});

// Endpoint to save consolidated GDD directly to the workspace
app.post("/api/save-gdd", async (req, res) => {
  try {
    const { markdown } = req.body;
    if (!markdown) {
      return res.status(400).json({ error: "No markdown content to save." });
    }
    const targetPath = path.join(process.cwd(), "Consolidated_GDD.md");
    await fs.promises.writeFile(targetPath, markdown, "utf-8");
    res.json({ success: true, path: "Consolidated_GDD.md" });
  } catch (error: any) {
    console.error("Error saving GDD file:", error);
    res.status(500).json({ error: error.message || "An error occurred while saving the GDD file." });
  }
});

// Endpoint to consolidate messy documents into a single source of truth GDD
app.post("/api/consolidate", async (req, res) => {
  try {
    const { documents, targetFocus, customDirectives, model } = req.body;

    if (!documents || !Array.isArray(documents) || documents.length === 0) {
      return res.status(400).json({ error: "No documents provided to consolidate." });
    }

    const selectedModel = model || "gemini-3.5-flash";

    const mergedDocsText = documents
      .map((doc, idx) => `=== DOCUMENT ${idx + 1}: ${doc.title || "Untitled"} ===\n${doc.content}`)
      .join("\n\n");

    const systemPrompt = `You are an elite Game Director, Lead Systems Architect, and Technical Producer. Your job is to help a game developer consolidate scattered, repetitive, or conflicting AI-generated architecture and design documents into a single, high-fidelity, crystal-clear "Single Source of Truth" (SSOT) Game Design Document (GDD) with a laser focus on their **Vertical Slice**.

Adhere to these strict rules:
1. **Respect Existing Decisions**: Do not change the fundamental decisions of the game (genre, mechanics, core setting). Simplify, clean up, and organize them.
2. **Strict Scope Discipline**: Game developers fail due to scope creep. Clearly categorize what belongs in the **Vertical Slice** (the 5-10 minute core loop prototype that proves the game's fun factor) and what is **Out of Scope (Post-Vertical Slice / Backlog)**.
3. **No Tech-Larping or AI Slop**: Do not include meaningless telemetry, fictional debug commands, or overly grandiose terminology. Keep labels simple, direct, and actionable.
4. **Architectural Clarity**: Organize the systems logically. Define core gameplay loops, essential data models, and clean class/component separation.

Structure your response in Markdown with the following standardized headings:
# 🎮 Game Overview & Core Pillars
*Provide a concise summary of the game, target audience, and the 3-4 defining Pillars that guide all design decisions.*

# 🔁 Core Gameplay Loop
*Describe the minute-to-minute core loop. What is the player actively doing, feeling, and receiving as feedback?*

# ⚔️ Vertical Slice Scope (In-Scope vs. Out-of-Scope)
*Clearly list what must be implemented for the vertical slice vs. what should be stubbed, mocked, or deferred (e.g., full save-load, 50 levels, advanced skill trees are OUT; movement, basic combat, and 1 core level greybox are IN).*

# 🏗️ Technical Architecture & Key Systems
*A clean engineering breakdown: main managers (e.g. GameManager, PlayerController, AudioDirector), basic state machines, and primary data data structures. Keep it simple and direct.*

# 📅 Vertical Slice Roadmap
*An ordered list of Milestones to get the prototype playable, starting from the greybox movement to core mechanics feel.*`;

    const userPrompt = `Here is the target focus of the developer:
"${targetFocus || "General Vertical Slice consolidation"}"

${customDirectives ? `Additional Directives from the Developer:\n"${customDirectives}"\n` : ""}

Here are the scattered raw documents/architecture files pasted by the developer:
${mergedDocsText}

Please parse, merge, deduplicate, and organize all of these into a pristine, highly actionable GDD focused heavily on achieving a successful Vertical Slice prototype. Keep it professional, crisp, and clean. Ensure the tone is supportive, practical, and highly focused on production execution.`;

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
      },
    });

    const markdownOutput = response.text || "Failed to generate GDD content.";
    res.json({ markdown: markdownOutput });
  } catch (error: any) {
    console.error("Error in /api/consolidate:", error);
    res.status(500).json({ error: error.message || "An error occurred while consolidating documents." });
  }
});

// Endpoint to generate modular backlog tasks for the Vertical Slice based on GDD markdown
app.post("/api/suggest-backlog", async (req, res) => {
  try {
    const { gddMarkdown, model } = req.body;

    if (!gddMarkdown) {
      return res.status(400).json({ error: "No GDD content provided." });
    }

    const selectedModel = model || "gemini-3.5-flash";

    const systemPrompt = `You are a Technical Producer and Scrum Master for a professional indie game studio. Your goal is to break down a Game Design Document (GDD) into highly actionable, granular development tasks specifically for the **Vertical Slice**.

Every task MUST follow this format:
- **Title**: A short, action-oriented title (e.g., "Implement Player Standard WASD Movement").
- **Section**: One of: "Gameplay Mechanics", "Technical Systems", "Assets & Level Design", "UI & Game Loop".
- **Description**: A 2-3 sentence technical specification of what needs to be done.
- **Vertical Slice Target**: Why this task is critical for the 5-10 minute vertical slice prototype, or how it can be simplified (e.g. "Use standard capsule collider; skip advanced animation blending for now").

Your output MUST be a valid JSON array of objects with the following schema:
[
  {
    "title": "Task Title",
    "section": "Gameplay Mechanics",
    "description": "Task description details...",
    "sliceTarget": "Why and how to build it for the vertical slice..."
  }
]

Do not include any markdown wrappers or backticks around the JSON. Just return the raw JSON array. Produce 6 to 10 highly essential, high-priority tasks to launch their backlog.`;

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: `Based on this GDD markdown, extract and generate the absolute most critical developer backlog tasks for the Vertical Slice:\n\n${gddMarkdown}`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    let jsonStr = response.text || "[]";
    // Sanity clean-up if markdown is returned by accident
    if (jsonStr.startsWith("```json")) {
      jsonStr = jsonStr.substring(7);
    }
    if (jsonStr.endsWith("```")) {
      jsonStr = jsonStr.substring(0, jsonStr.length - 3);
    }
    jsonStr = jsonStr.trim();

    const tasks = JSON.parse(jsonStr);
    res.json({ tasks });
  } catch (error: any) {
    console.error("Error in /api/suggest-backlog:", error);
    res.status(500).json({ error: error.message || "An error occurred while generating backlog." });
  }
});

// Wrap dev and static middleware in an async function to avoid top-level await in CJS output
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting express/vite full-stack server:", err);
});
