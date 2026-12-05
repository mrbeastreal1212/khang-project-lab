# Project Handover Guide (`khang-project-lab`)

This document summarizes everything built so far in **Khang's Project Lab** so the next agent (or developer) can seamlessly inherit the codebase and continue development.

---

## 1. Project Overview & Core Constraints

- **Goal:** A personal Computer Science Project Lab portfolio showcasing projects in Game Development, Machine Learning, Web Development, and Competitive Programming.
- **Learning Purpose:** The repository is also used by the owner (Khang) to learn React and Next.js step-by-step. **Keep all code simple, explicit, readable, and beginner-friendly.**
- **Tech Stack & Rules (Do Not Violate Without Asking):**
  - **Framework:** Next.js `16.4.1` (App Router)
  - **Language:** JavaScript only (`.js` / `.mjs`) — **no TypeScript**
  - **Styling:** Plain CSS in `app/globals.css` — **no Tailwind CSS, no external UI libraries**
  - **Data/State:** Local JS data (`data/projects.js`) and basic React `useState` — **no database, no backend API, no authentication, no external state libraries**
  - **Static Export:** `next.config.mjs` sets `output: "export"` for Netlify static hosting.

---

## 2. Work Completed (Days 1–6)

### Day 1 — Project Setup & Core Layout
- Bootstrapped Next.js App Router project in JavaScript with `npm`.
- Created global layout (`app/layout.js`), sticky navigation bar (`components/Navbar.js`), footer (`components/Footer.js`), and favicon (`app/icon.svg`).
- Built a clean developer dark-theme stylesheet in `app/globals.css` with CSS variables and responsive breakpoints.

### Day 2 — Reusable `ProjectCard` Component
- Created `components/ProjectCard.js` accepting props (`title`, `category`, `description`, `technologies`).
- Added responsive `.projects-grid` layout:
  - Desktop (`> 860px`): 3 columns
  - Tablet (`581px – 860px`): 2 columns
  - Mobile (`≤ 580px`): 1 column

### Day 3 — Data-Driven Refactor
- Created `data/projects.js` exporting the `projects` array of objects (with `technologies` as an array of strings).
- Updated `ProjectCard.js` to format `technologies` cleanly with `" • "`.
- Refactored `app/page.js` and `app/projects/page.js` to render cards dynamically via `projects.map(...)` using `project.id` as `key`.

### Day 4 — Interactive Category Filtering
- Converted `app/projects/page.js` into a Client Component (`"use client"`) using `useState("All")`.
- Added category filter buttons (`All`, `Game Development`, `Machine Learning`, `Web Development`, `Competitive Programming`) and `"No projects found."` empty state.
- Moved `/projects` page metadata into `app/projects/layout.js` (since Client Components cannot export `metadata`).
- Kept `app/page.js` (homepage) without filtering.

### Day 5 — Dynamic Project Detail Pages
- Added `slug`, `github: null`, and `demo: null` fields to every project in `data/projects.js`.
- Added `slug` prop and `"View Project →"` `<Link href={`/projects/${slug}`}>` to `components/ProjectCard.js`.
- Created `app/projects/[slug]/page.js`:
  - Reads `slug` from `await params` (Next.js 16 async params).
  - Finds the project via `projects.find((p) => p.slug === slug)` and calls `notFound()` if missing.
  - Implements `generateStaticParams()` and `generateMetadata()`.
  - Displays Category, Title, Description, Tech badges, *About This Project*, *What I Learned* placeholder, *Links* (conditional on `github`/`demo`), and `← Back to Projects`.

### Day 6 — Git, GitHub & Netlify Deployment
- Updated `README.md` with project overview and `npm install` / `npm run dev` instructions.
- Initialized Git on branch `main` and pushed to `https://github.com/mrbeastreal1212/khang-project-lab.git`.
- Configured `next.config.mjs` (`output: "export"`) and created `netlify.toml` (`command = "npm run build"`, `publish = "out"`) to fix Netlify 404 on static deployment.

---

## 3. Current Repository Structure

```text
cs-project-lab/
├── app/
│   ├── globals.css              # Global dark theme, layout, card, filter, and detail styles
│   ├── icon.svg                 # SVG favicon
│   ├── layout.js                # RootLayout (metadata, Navbar, <main>, Footer)
│   ├── page.js                  # Homepage ("/"): Hero + Featured Projects (Server Component)
│   └── projects/
│       ├── layout.js            # Metadata for /projects
│       ├── page.js              # Projects list + category filter ("use client")
│       └── [slug]/
│           └── page.js          # Dynamic project detail page (SSG via generateStaticParams)
├── components/
│   ├── Footer.js                # Footer ("Built while learning Computer Science.")
│   ├── Navbar.js                # Header nav (Brand: "Web cua tui", Home, Projects, GitHub "#")
│   └── ProjectCard.js           # Reusable project card component
├── data/
│   └── projects.js              # Single source of truth for all 6 projects
├── public/                      # Static assets (currently empty)
├── .gitignore                   # Ignores node_modules, .next, out, .env*, etc.
├── AGENTS.md                    # Next.js 16 agent guidance (auto-managed by Next.js)
├── HANDOVER.md                  # This handover document
├── eslint.config.mjs            # ESLint configuration
├── jsconfig.json                # Path alias: @/* -> ./*
├── netlify.toml                 # Netlify build & publish ("out") config
├── next.config.mjs              # Next.js config (output: "export")
├── package.json                 # Next 16.4.1, React 19.3.0, ESLint 9
└── README.md                    # Basic setup instructions
```

### Current Projects in `data/projects.js`
1. `platform-game` — *Platform Game* (`Game Development`)
2. `machine-learning-experiment` — *Machine Learning Experiment* (`Machine Learning`)
3. `web-project` — *Web Project* (`Web Development`)
4. `binary-search-tree-visualizer` — *Binary Search Tree Visualizer* (`Competitive Programming`)
5. `sorting-algorithm-visualizer` — *Sorting Algorithm Visualizer* (`Competitive Programming`)
6. `my-linear-regression` — *Linear Regression Demo* (`Machine Learning`)

*(Note: The user also customized `Navbar.js` brand text to `"Web cua tui"` in commit `739f5c8`.)*

---

## 4. Environment, Tooling & Deployment Notes

- **Local Workspace:** `C:\Users\khang\.gemini\antigravity\scratch\cs-project-lab`
- **Runtime:** Node.js `v24.20.0`, npm `11.19.0`
- **Git & GitHub:**
  - Branch: `main`
  - Remote `origin`: `https://github.com/mrbeastreal1212/khang-project-lab.git`
  - GitHub CLI (`gh` `2.106.1`) is installed at `C:\Program Files\GitHub CLI\gh.exe` and authenticated as `mrbeastreal1212`.
- **Netlify:** Connected to GitHub `main`. Pushing to `main` automatically triggers `npm run build` and deploys `out/`.
- **Important Next.js 16 Static Export Caveat:**
  - Because `next.config.mjs` uses `output: "export"`, **every dynamic route must export `generateStaticParams()`** and avoid dynamic server-only APIs (`cookies()`, `headers()`, etc.) unless `output: "export"` is intentionally changed.

---

## 5. Commands for Local Development & Verification

```bash
# Start development server (Hot Reload at http://localhost:3000)
npm run dev

# Run ESLint
npm run lint

# Run production static export build (outputs to out/)
npm run build
```

---

## 6. Suggested Next Steps (For Future Days)

1. **Real Links & Content:** Replace placeholder `github: null` / `demo: null` in `data/projects.js`, update the Navbar `GitHub` link from `"#"` to the real profile/repo URL, and fill in real *"What I Learned"* notes.
2. **Project Screenshots / Media:** Store project images in `public/` and display them on `ProjectCard` or `[slug]/page.js`.
3. **Search Input:** Add a simple text search alongside category filtering on `/projects`.
4. **About Page:** Add `/about` with Khang's CS learning journey and skills.
5. **Theme Toggle:** Optional Light/Dark mode switch using CSS variables.
# Learning projects update — 2026-12-05

The original handover is preserved above. The registry retains its six historical slugs. Five additional lessons have authored bilingual content in `components/lessons/`. The detail route selects the matching lesson through `data/project-lessons.js`. Categories are derived from the registry.

| Route under /projects/ | Lesson |
| --- | --- |
| tree-centers | Iterative leaf pruning with an independent shortest-path check |
| grade-statistics | Interactive mean and median, including a zero score |
| image-classification-baselines | Five-nearest-neighbour image baselines and separate holdout results |
| car-price-benchmark | Held-out ridge regression compared with a training-median predictor |
| bubble-sheet-recognition | Blank, multiple and single marks on a five-option form |

Downloads in `public/learning/` contain authored educational material. Obtain licensed data separately to reproduce data-dependent experiments. The image ZIP contains its dependency file. For the car-price script use Python and NumPy. For the scanner use NumPy and OpenCV. Tree centers and the grade exercise use the Python standard library.

Use Node 24, `npm ci`, `npm run lint` and `npm run build`. Netlify publishes `out/`; the Windows postbuild script provides dotted navigation payload filenames for static serving. The portfolio domain supplied by the owner is https://pkwebsite1202.netlify.app. Confirm deployment using the emitted lesson HTML and download hashes.

## Interactive release

Fourteen project URLs are included. The additional RGB pixel grid at `/projects/rgb-pixel-grid` is a practical companion to the array-based image-editing notebook.

All six historical project URLs now open working exercises. The platformer uses a newly authored level with turn-based movement. The web card editor exposes its generated HTML. The classification and regression labs train on editable points in memory. The two algorithm visualizers accept input, pause and step forward or backward. The tree-centre lesson also accepts an edge list.

The CSV workbench under `/projects/csv-cleaning` reads UTF-8 comma-separated text locally. A small authored notebook reproduces the transformation. The sheet reader accepts a local picture or a generated practice sheet. The image and vehicle predictors require the visitor to select a compatible private model file. Their pages link to training code. Keep all fitted parameters, source data and original notebook outputs outside the public repository.

The Google sign-in lesson under `/projects/google-auth-profiles` demonstrates ownership rules in the browser. Its downloadable standalone app connects to the Firebase Auth and Firestore emulators on loopback. The fictional Google chooser, session restoration, owner CRUD and denied cross-account access can be tested without connecting to a real project. See the README in the download.

For an interactive release, check the exported pages in Chrome at desktop and mobile widths. Submit invalid input, exercise the generated sheet and test local model import, prediction and rejection. Verify that SVG chart titles have text in the static HTML and that direct loads show no React hydration errors. A successful local export does not establish the production deploy SHA.
## Current release · Applications for visitors

The directory has 34 project routes. Search by title, technology, Vietnamese description or slug. Older milestones below describe earlier versions.

- Car Price, Apples vs Tomatoes and Dogs vs Cats load fitted parameters from `public/models/`. The owner authorized these three models. The car form checks training bounds and observed brand/model pairs. Check the model scores and scope on the corresponding project pages before interpreting a prediction.
- Detect Face and Book uses Google’s Apache-licensed BlazeFace and EfficientDet-Lite0. The replacement was selected because the original two-class Teachable Machine model cannot locate objects. Both models and the MediaPipe runtime are served by the site. The build and development commands copy the runtime from the locked npm package. Camera frames and selected photos stay in the browser. License and provenance are in `public/vision-models/`.
- The anime catalogue uses licensed films. The concert exercise calculates a local estimate. The blog and product-entry apps store the visitor's own entries locally. The product API catalogue reads a public endpoint and can retry a failed load.
- The data-analysis pages take a visitor's CSV. Source records, aviation aggregates and traffic aggregates are kept private. The data-analysis and model-training notebooks underlying the exercises are documented in the owner's private reconciliation.
- On the owner's machine the Google account and email account labs link to the running Firebase emulators. Hosted identity and shared database access remain pending by owner decision. Public pages explain availability.
- GameMaker projects, checkpoints, clinical teaching examples, short practice scripts, unmodified templates and third-party reference code remain in the private inventory. The earlier platform physics exercise remains at its original URL.

Release checks: run `npm ci`, `npm run lint`, `node scripts/test-learning-labs.mjs` and `npm run build` with Node 24. Verify the exported routes in Chrome, including automatic model loading, unsupported inputs, camera stop/restart, site search, local storage and CSV filters. A Netlify deploy permalink can be matched against the Git SHA if the main site requires authentication.
