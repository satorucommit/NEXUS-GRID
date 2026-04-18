<div align="center">

<h1>⬡ NexusGrid</h1>
<p><strong>Collaborative Intelligence Platform</strong></p>

<p>
  A premium, real-time data intelligence platform built for high-velocity teams.<br/>
  Collaborate on spreadsheets, run visual queries, orchestrate ETL pipelines, and explore data — all in one browser.
</p>

<p>
  <img alt="SvelteKit" src="https://img.shields.io/badge/SvelteKit-5.x-FF3E00?style=flat-square&logo=svelte&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="D3.js" src="https://img.shields.io/badge/D3.js-7.x-F9A03C?style=flat-square&logo=d3.js&logoColor=white" />
  <img alt="XState" src="https://img.shields.io/badge/XState-5.x-121212?style=flat-square" />
  <img alt="tRPC" src="https://img.shields.io/badge/tRPC-11.x-398CCB?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green?style=flat-square" />
</p>

</div>

---

## ✦ Overview

NexusGrid is a full-featured, browser-native data collaboration platform designed to replace fragmented data toolchains. It combines a real-time collaborative spreadsheet, a drag-and-drop SQL query builder, a WASM-powered data science sandbox, pipeline orchestration, and rich D3 visualizations — all within a single, premium dark-mode interface.

---

## ✦ Features

| Module | Description |
|---|---|
| **Dashboard** | Live system metrics, pipeline health, team activity feed |
| **Collaborative Spreadsheet** | Real-time multi-user cell editing via CRDT logic |
| **Visual Query Builder** | Drag-and-drop SQL builder with live result preview |
| **Data Pipelines** | Durable ETL workflow orchestration with step-by-step tracking |
| **Data Lab** | Browser-side data science environment powered by WebAssembly |
| **Visualizations** | Interactive, animated charts and graphs via D3.js |
| **Intelligent Search** | Unified full-text search across datasets, queries, and pipelines |
| **Command Palette** | Keyboard-first navigation (`Ctrl+K`) across all modules |

---

## ✦ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [SvelteKit 2](https://kit.svelte.dev/) + [Svelte 5](https://svelte.dev/) (Runes API) |
| **Language** | TypeScript 6 |
| **State Machines** | [XState 5](https://xstate.js.org/) + `@xstate/svelte` |
| **API Layer** | [tRPC 11](https://trpc.io/) + [Zod 4](https://zod.dev/) + SuperJSON |
| **Visualization** | [D3.js 7](https://d3js.org/) |
| **Build Tool** | [Vite 8](https://vitejs.dev/) |
| **Styling** | Vanilla CSS with a custom dark-mode design system |
| **Unique IDs** | `uuid` |

---

## ✦ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) **v18+**
- `npm`, `pnpm`, or `yarn`

### Installation

```sh
# 1. Clone the repository
git clone https://github.com/your-username/nexus-grid.git
cd nexus-grid

# 2. Install dependencies
npm install
```

### Development

```sh
# Start the local dev server at http://localhost:5173
npm run dev

# Expose to the local network (e.g. for mobile testing)
npm run dev -- --host

# Open directly in the browser
npm run dev -- --open
```

### Type Checking

```sh
# Run a one-time type check
npm run check

# Run in watch mode
npm run check:watch
```

---

## ✦ Building for Production

```sh
# Compile the production bundle
npm run build

# Preview the production build locally
npm run preview
```

> **Note:** Deploying to a specific environment (Vercel, Cloudflare Pages, Node, etc.) requires installing the appropriate [SvelteKit adapter](https://svelte.dev/docs/kit/adapters) in `svelte.config.js`.

---

## ✦ Project Structure

```
nexus-grid/
├── src/
│   ├── app.css                   # Global design system & CSS tokens
│   ├── lib/
│   │   ├── components/           # All UI components
│   │   │   ├── Dashboard.svelte
│   │   │   ├── Header.svelte
│   │   │   ├── Sidebar.svelte
│   │   │   ├── Spreadsheet.svelte
│   │   │   ├── QueryBuilder.svelte
│   │   │   ├── Pipelines.svelte
│   │   │   ├── DataLab.svelte
│   │   │   ├── Visualizations.svelte
│   │   │   ├── SearchPanel.svelte
│   │   │   ├── CommandPalette.svelte
│   │   │   └── MiniChart.svelte
│   │   ├── stores.svelte.ts      # Reactive global state (Svelte 5 runes)
│   │   └── types.ts              # Shared TypeScript interfaces
│   └── routes/
│       ├── +layout.svelte        # Root layout & SEO metadata
│       └── +page.svelte          # Main app shell & routing
├── static/
├── svelte.config.js
├── vite.config.ts
└── package.json
```

---

## ✦ Design System

NexusGrid ships with a fully custom dark-mode CSS design system defined in `src/app.css`, featuring:

- **Color palette** — Indigo/violet/pink accent spectrum on deep navy backgrounds
- **Glassmorphism** — `.glass` and `.glass-strong` utility classes with backdrop blur
- **Typography** — `Outfit` (display) + `JetBrains Mono` (code)
- **Animated gradients** — Brand gradient shifts and floating ambient background orbs
- **Component utilities** — `.card`, `.btn`, `.badge`, `.input`, `.skeleton` primitives
- **Micro-animations** — `fadeIn`, `shimmer`, `pulse`, `float`, `spin`, `gridPulse`

---

## ✦ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` | Open Command Palette |

---

## ✦ License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  <sub>Built with ⬡ and SvelteKit</sub>
</div>
