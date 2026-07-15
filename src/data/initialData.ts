import { ScatterDoc, BacklogTask } from "../types";

export const initialScatterDocs: ScatterDoc[] = [
  {
    id: "doc-1",
    title: "AI Pitch & Bloated Features",
    content: `Pitch: An action-adventure roguelite with time-travel mechanics.
Features Suggested by AI Director:
1. Dynamic timeline butterflies where player actions change 5 future eras.
2. Full persistent base-building hub with 12 upgradeable vendors.
3. Procedurally generated infinite weapon mod system with 4,000 combinations.
4. Integrated multiplayer co-op with server-side matchmaking.
5. In-depth cooking and crafting minigame featuring 80 distinct recipes.
6. 4K high-fidelity volumetric wind simulation system.
7. Localized voice acting in 8 languages with lip-sync technology.
8. Daily challenges and a global leaderboard.`,
  },
  {
    id: "doc-2",
    title: "Messy Architecture Spec",
    content: `TECHNICAL ARCHITECTURE SYSTEM (PROPOSAL v4):
- We will have a multi-layered Microservices backend using Node.js, Express, Go, and Redis to store active player sessions.
- Game Engine: Unity / Unreal.
- The Player controller should use a customized Physics-based custom character controller that calculates gravity vectors on a per-vertex basis to support spherical worlds.
- Save system: SQL database integration so users never lose their saved states. Cloud backups are initiated every 15 seconds.
- Localization System: Auto-detects region and requests translation blobs from AWS Translate at runtime.
- Audio: Adaptive procedural synth music engine that changes key based on the player's current biometric stress level.`,
  },
  {
    id: "doc-3",
    title: "Vertical Slice Ideas",
    content: `Vertical Slice Target:
Show off the combat and the time-rewind mechanic.
The level should take about 5 minutes.
We need 1 boss fight, 3 enemy types, a tutorial section, an ending cutscene, and a fully functional options menu with graphics calibrator.
Art Style: Photorealistic 3D environment with heavy particle effects.
Wait, maybe we should simplify this to 2D stylized pixel art instead to fit the development timeline? The AI director kept switching between 3D photorealistic and 2D pixel-art depending on the prompt.`,
  },
];

export const initialBacklogTasks: BacklogTask[] = [
  {
    id: "task-1",
    title: "Implement Standard 2D WASD Movement",
    section: "Gameplay Mechanics",
    description: "Create basic 2D player physics and input mapping. Keep it simple and responsive.",
    sliceTarget: "Essential for core control feel. Use standard engine colliders and simple speed variables.",
    status: "todo",
  },
  {
    id: "task-2",
    title: "Basic Combat Attack (Melee Strike)",
    section: "Gameplay Mechanics",
    description: "Implement a simple front-facing hit trigger with basic hit-stop and screenshake.",
    sliceTarget: "The heart of combat feedback. Must feel satisfying to hit the dummy/enemy.",
    status: "todo",
  },
  {
    id: "task-3",
    title: "Time-Rewind Mechanic (3-Second Memory Buffer)",
    section: "Gameplay Mechanics",
    description: "Save player positions to an array of size 180 (3 seconds at 60fps) and reverse the queue on trigger.",
    sliceTarget: "Our unique USP (Unique Selling Proposition). Need a clean, simplified prototype of this first.",
    status: "in_progress",
  },
  {
    id: "task-4",
    title: "First Greybox Sandbox Level",
    section: "Assets & Level Design",
    description: "Use simple boxes/platforms to design a 3-minute combat and platforming flow.",
    sliceTarget: "Allows immediate iteration on jumping heights, attack ranges, and pacing without final art blocking.",
    status: "todo",
  },
  {
    id: "task-5",
    title: "GameManager State Machine",
    section: "Technical Systems",
    description: "Simple state enum: MainMenu, Playing, Paused, GameOver, Rewinding.",
    sliceTarget: "Critical backend state control. Solves architecture spaghetti before we start coding.",
    status: "done",
  },
];

export const verticalSliceGuidelines = {
  intro: "A Vertical Slice is a fully playable, polished portion of your game that acts as a prototype. It is the absolute highest priority for a solo or small team developer aiming to transition to full-time.",
  keyRules: [
    {
      title: "Define the Core Loop First",
      text: "If your core loop (e.g., Jump → Strike → Rewind Time) isn't fun in greybox (no textures, basic shapes), final assets and 40-hour storylines will not save it. Strip all peripheral systems.",
    },
    {
      title: "Establish Scope Boundaries",
      text: "For the Vertical Slice, cut out Base-building, character customization, multiplayer, deep save/load setups, and infinite levels. Stub them using mock data or exclude them completely.",
    },
    {
      title: "Aim for High-Feedback Polish",
      text: "A vertical slice should have juice. Sound effects, micro-screenshakes, hit-stops, and particles on impact make simple actions feel commercial-grade. Prioritize feel over content volume.",
    },
    {
      title: "One Source of Truth",
      text: "Avoid writing 50 separate specs. Keep your GDD in a single file (like a centralized Markdown file in your GitHub repo) and update it continuously. If a feature isn't in the vertical slice, mark it as 'POST-VERTICAL SLICE' to avoid distraction.",
    },
  ],
};
