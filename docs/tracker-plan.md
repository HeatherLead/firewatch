# Implementation Tracker Plan

Because this project is visual, interactive, and iterative, we will maintain a single living file at the project root: **`IMPLEMENTATION_TRACKER.md`**, created immediately after **Phase 0 (Project Setup)**.

It acts as our shared source of truth for **progress**, **change requests**, **design decisions**, **asset licensing**, and **Iris Xe performance checks**.

---

## 1. Purpose & How We Will Use It Together

1. **At the start of each sub-phase:** I check `IMPLEMENTATION_TRACKER.md` for any new notes, scope changes, or preferences you added, then mark the sub-phase `IN_PROGRESS`.
2. **During or after each sub-phase:** I update status, list files created/modified, note anything needing your visual review (`NEEDS_REVIEW`), and record Iris Xe FPS/draw-call readings where relevant.
3. **How you communicate changes anytime:**
   - Either tell me directly in chat, **or** edit the **"Change Requests & Ideas Inbox"** / **"User Feedback"** sections right inside `IMPLEMENTATION_TRACKER.md` and tell me to sync.
   - Every change request gets an ID (`CR-01`, `CR-02`, ...), impact assessment (which phase/files it affects), and status (`OPEN` → `APPROVED` → `INTEGRATED`).

---

## 2. Status Legend

| Badge | Meaning |
| --- | --- |
| `TODO` | Planned, not yet started |
| `IN_PROGRESS` | Currently being implemented |
| `NEEDS_REVIEW` | Code complete; waiting for your visual check / feedback |
| `CHANGED` | Scope or behavior updated via a Change Request |
| `BLOCKED` | Waiting on a decision, asset, or API key |
| `DONE` | Verified and accepted by you |

---

## 3. Planned Sections Inside `IMPLEMENTATION_TRACKER.md`

### Section A: Live Dashboard & Current Focus
- Current Phase & Sub-phase
- Overall completion percentage & phase-by-phase progress bar
- Active blockers or questions waiting for your answer

### Section B: Change Requests & New Ideas Inbox (`CR-xx`)
- A dedicated table where **you** can drop new ideas (like your watchtower loading zoom or Obsidian graph pinboard tweaks) or modifications at any point:
  - `ID` | `Date` | `Requested Change` | `Target Phase` | `Status` | `Notes / Resolution`

### Section C: Key Design & Architecture Decisions (`DEC-xx`)
- Tracks locked-in choices so we never accidentally contradict earlier decisions (e.g., R3F v9 WebGL, 240s cycle length, Resend vs EmailJS, Pinboard graph behavior, Intro sequence style).

### Section D: Phase & Sub-Phase Checklist
- Mirrors every sub-phase from [implementation-plan.md](./implementation-plan.md) (`0.1` through `6.6`) with:
  - Sub-phase ID & Title
  - Status (`TODO` / `IN_PROGRESS` / `NEEDS_REVIEW` / `DONE`)
  - Target Files
  - Acceptance Check ("Done when")
  - Notes / Your Feedback

### Section E: Asset & Attribution Registry
- Tracks every external 3D model, texture, and audio clip downloaded during the build:
  - `Asset Name` | `Usage in Cabin/Outdoors` | `Source URL` | `Author` | `License (CC0 / CC-BY)` | `Triangles / Size` | `Credit Added?`
- Feeds directly into `src/content/credits.ts` so nothing is forgotten at launch.

### Section F: Performance Log (Iris Xe Baseline)
- Records real measurements at key milestones (Greybox, Day/Night Outdoors, Content UI, Art Pass, Launch):
  - `Milestone` | `Desktop FPS (Iris Xe)` | `Draw Calls` | `Triangles` | `Payload Size (MB)` | `Notes`

### Section G: Session Handoff / Communication Log
- Brief dated entries summarizing what was built in each session, what to test on `localhost:5173`, and what questions need your input next.

---

## 4. Workflow Cadence

```text
You review/approve plans
        │
        ▼
Execute Phase 0 (Project Setup) ──► Create IMPLEMENTATION_TRACKER.md
        │
        ▼
For each Sub-Phase (1.1 → 6.6):
  1. Confirm requirements / check Tracker Inbox
  2. Implement & verify TypeScript / build / FPS
  3. Mark NEEDS_REVIEW & share exact things to inspect visually
  4. Incorporate your feedback / log any CR-xx changes
  5. Mark DONE & move to next sub-phase
```
