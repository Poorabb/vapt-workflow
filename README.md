# VAPT Workflow — Interactive Horizontal Tree

A minimal, plain-text horizontal flowchart and progress tracker for Web Application Vulnerability Assessment & Penetration Testing (VAPT), ready to host directly on **GitHub Pages** with zero build steps.

Based on the OWASP Web Security Testing Guide (WSTG), OWASP Top 10 (2021), PortSwigger's workflow, and professional penetration-testing reports.

## Features

- **Plain-text nodes only** — no circles, boxes, or borders around nodes.
- **3-color status cycling** — click a node to expand its children and cycle its text color between:
  - **Yellow** — Testing
  - **Green** — Tested
  - **Red** — Vulnerability found
- **Horizontal tree layout** — starts at `VAPT` and flows outward through:
  1. Reconnaissance & Pre-engagement
  2. Scope Definition
  3. Application Mapping
  4. Attack Surface Analysis
  5. Vulnerability Assessment
  6. Vulnerabilities (OWASP Top 10 + Injection, XSS, Access Control, Auth/Session, CSRF/SSRF/Client-Side, API/Business Logic, Files/Deserialization, HTTP & Infrastructure — each with overview, how-to steps, payloads, copy button, and remediation)
  7. Exploitation & Validation
  8. Reporting & Retesting
- **Selectable option nodes** — technologies (web servers, backends, frontends, CMS/frameworks, CDN/WAF), cookie flags, trust boundaries, severity levels, and PoC types are split into separate child nodes so you can mark the exact ones discovered.
- **Reference drawer & personal notes** — right-click any node (or hover and click `info`) to view overview, how-to steps, safe verification payloads (with one-click Copy), remediation, tables, and save your own evidence notes.
- **Auto-saved progress** — all node colors, expanded branches, notes, target name, and theme persist in `localStorage`.
- **Pan, zoom, search & filter** — drag to pan, scroll to zoom, search across titles/how-to/payloads/notes, or filter by testing / tested / vulnerability found status.
- **Export & Import** — download a JSON backup or copy/download a Markdown summary of your engagement.

## Controls

| Action | Result |
| --- | --- |
| Click collapsed branch | Expands child nodes & marks text **Testing** (yellow) if neutral |
| Click expanded branch or leaf | Cycles status: default → **Testing** (yellow) → **Tested** (green) → **Vulnerability found** (red) → default |
| Double-click branch (or hover `hide`) | Collapses / re-expands branch without changing status |
| Right-click node (or `Ctrl/Cmd + Click` or hover `info`) | Opens details, how-to steps, payloads & notes drawer |
| Drag canvas | Pan |
| Scroll wheel | Zoom around pointer |
| `0` | Fit visible tree to screen |
| `Ctrl/Cmd + K` | Focus search |
| `Esc` | Close drawer / modal |

## Deploy on GitHub Pages

1. Push this repository to GitHub (e.g., `vapt-workflow`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then click **Save**.
5. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

## Files

- `index.html` — App shell and layout
- `styles.css` — Dark/light themes and plain-text horizontal tree styling
- `vulnerabilities.js` — OWASP Top 10 & comprehensive web/API vulnerabilities library (how-to, payloads, remediation)
- `data.js` — Complete VAPT workflow hierarchy
- `app.js` — Horizontal tree layout engine, SVG connectors, state persistence, search, and export/import
- `.nojekyll` — Ensures GitHub Pages serves static assets cleanly
