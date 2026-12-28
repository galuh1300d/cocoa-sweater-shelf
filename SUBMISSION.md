# Devpost submission — Cognizant Open Agentic Web Challenge

**Deadline:** 11 January 2027, 23:00 WIB (08:00 PT / 16:00 UTC).
**Status:** all entrant-side assets are ready; the remaining steps are user-only (YouTube upload,
Devpost sign-in and submission, optional Otari account/key). See the checklist at the bottom.

## Links

| Field | Value |
| --- | --- |
| Live site (HTTPS) | https://galuh1300d.github.io/cocoa-sweater-shelf/ |
| Source repository (public, Apache-2.0) | https://github.com/galuh1300d/cocoa-sweater-shelf |
| Demo video file (< 2 minutes) | [`demo/agentic-web-demo.mp4`](demo/agentic-web-demo.mp4) — upload to YouTube as a public/unlisted-link video and paste the YouTube URL into Devpost |
| Video script | [`demo/VIDEO_SCRIPT.md`](demo/VIDEO_SCRIPT.md) |
| Conformance report (public HTTPS) | [`demo/conformance-public-https.txt`](demo/conformance-public-https.txt) |
| Conformance report (local, scripted) | [`demo/conformance-local.txt`](demo/conformance-local.txt) |
| Network definition | [`cocoa_shelf.hocon`](cocoa_shelf.hocon) → [`cocoa_shelf.network.json`](cocoa_shelf.network.json) |
| Public manifest | [`agent-manifest.json`](agent-manifest.json) |

## Project name

**Cocoa's Sweater Shelf — a browser-run agentic website for small memories and gentle reminders**

## Short description (tagline)

A tiny, static website whose resident agent runs entirely in the visitor's browser: it reads the
real page state, knits a memory onto the sweater, and asks for explicit confirmation before
knitting an irreversible reminder.

## Full description (for Devpost "About the project")

Cocoa's Sweater Shelf is a static, open agentic website built for the Cognizant Open Agentic Web
Challenge. It is a small, warm demo page — a sweater, four yarn colours, a basket and a handful of
reminder knots — with a real two-agent Neuro SAN network running in the browser tab through the
published Open Agentic Web runtime (MVP Profile 0.3).

There is no application server behind it. The page publishes the files the MVP profile asks for:
`agent-manifest.json`, a resolved, data-only `cocoa_shelf.network.json` compiled from
`cocoa_shelf.hocon`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy*.json`, an action
bridge (`bridge/action-bridge.html`) that shares only the public read with other agent sites,
and the reference browser runtime. Everything is served as static files over HTTPS from GitHub
Pages.

The visitor brings their own model key (BYOK, stored in the browser and sent only to the chosen
router, default Otari `https://api.otari.ai/api/v1` and model `alibaba/qwen3.8-flash`). The agent
loop, tool calls and confirmations all happen in the tab.

### How it works — the agentic site flow

1. **Boot.** `site.js` boots the reference runtime from `./runtime/index.js`. The runtime loads
   `agent-manifest.json`, fetches `cocoa_shelf.network.json`, validates the network and mounts the
   chat and the "Agents working for you" panel next to the page.
2. **Visitor message.** The visitor's message starts a turn at the front agent,
   `cocoa_shelf_assistant`. Model requests go from the page to the visitor's router; the page's
   own data never goes anywhere else.
3. **Two agents.**
   - `cocoa_shelf_assistant` (front agent, "Cocoa") explains the demo, reads the shelf, and knits
     memories. It has tools `website_get_shelf_state` (read) and `website_add_memory` (write),
     plus the handoff tool `reminder_keeper`.
   - `reminder_keeper` is a specialist the front agent calls for any reminder request. It can
     only read the shelf and call `website_knit_reminder`; it cannot add or remove anything else.
4. **Three site actions** (declared in `agent-manifest.json` → `actions.agentTools`, defined in
   `site-actions.js` with JSON Schemas and an `effect`, and backed by the same `App` operations
   the page's own forms use):
   - `get_shelf_state` — **read**. Returns the date/time, palette, allowed reminder times, limits,
     current memories and reminders, and the shelf `version`.
   - `add_memory` — **write** (reversible). Validates the text (≤ 120 chars) and colour against
     the palette, appends a memory card to the sweater, and bumps the shelf version.
   - `knit_reminder` — **irreversible**. Requires `text`, one of the four `when` options and the
     current `expectedVersion`. Before anything runs, the runtime asks the visitor through a
     dialog written for this action ("Knit this reminder onto the sweater?") that shows the
     reminder text, the chosen time and the exact tool call under Technical details. Declining
     changes nothing; confirming appends the knot. A stale `expectedVersion` is refused.
5. **Grounding and safety.** The agents are instructed to answer only from `website_*` tool
   results and never to invent prices, orders or notifications. The site states plainly what it
   cannot do (no real orders, payments, notifications, persistence or third-party contacts) and
   refuses out-of-scope requests such as "order a real sweater and ship it to Jakarta". The
   visitor's key goes only to the router; the site sends no provider key of its own.
6. **Linking.** The action bridge shares only the public read (`get_shelf_state` returning
   palette, times, limits and page facts — never a visitor's memories) with any calling site;
   writes are not shared. `peer_policy` is closed and the site calls no partner.

### How it meets the MVP Profile 0.3

| Profile requirement | How this site meets it |
| --- | --- |
| Static HTTPS site, public CORS | GitHub Pages over HTTPS; `Access-Control-Allow-Origin: *` on the manifest, network file, `links.json`, `agent-mcp.json`, `.well-known/*` and runtime files (verified with `curl -I` and the official checker: S1, S2, M2, N2 pass). |
| Public agent manifest (§3.3) | `agent-manifest.json` lists `cocoa_shelf` with `front_man: cocoa_shelf_assistant`, `hocon: ./cocoa_shelf.network.json`, `llm_router` (Otari, BYOK), `byok_router`, `peer_policy: closed`, `agent_mcp`, `theme`, `linking`, `deployment` and `actions`. M1, M3, M4, M5 pass. |
| Data-only network definition (§2, §3.3) | `cocoa_shelf.hocon` compiled by `build_network.mjs` into `cocoa_shelf.network.json` — no includes, no substitutions, no local paths; 2 agents, 3 website tools, 1 agent handoff. N3–N12 pass. |
| Browser runtime (§3, §6) | Reference runtime copied unmodified into `runtime/`; `site.js` boots it on the page's origin. The page makes real model requests carrying the published agents' instructions and tools. P1 passes. |
| Grounded capabilities (§6) | Agents call the site's own JSON-Schema actions as tools; `page.grounded` (P3) passes — `website_get_shelf_state` offered, called, result returned. |
| Irreversible actions ask first (§3.1) | `knit_reminder` has `effect: "irreversible"`; the page's own dialog opens before it runs and shows the details. `page.asks` (P4) passes: the check declined and nothing was sent. |
| Visitor key only to router (§4) | BYOK in ⚙ AI model settings; no site key in public files; `page.key` (P6) passes — the check's key went only to `api.otari.ai`. |
| Discovery/linking (§3.3) | `links.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `bridge/action-bridge.html` + `bridge/agent-manifest.json` + `bridge/bridge-actions.js` sharing only the public read. L1 passes. |
| Stage 1 conformance | Official `conformance/check_site.mjs` at upstream commit `a5efcf59` run against the public HTTPS URL: **PASS** on every file check (S1–R1) and page check (P1, P3–P6). P2 (`page.model`) is INFO because no `CONFORMANCE_OTARI_API_KEY` was available in this environment; see Otari notes. |
| Tests | `node --test tests/*.test.mjs`: **10/10 pass** against the real runtime and page code with a scripted model (no key). |

### Technologies

- **Open Agentic Web MVP Profile 0.3** reference browser runtime (`cognizant-ai-labs/agentic-web`,
  Apache-2.0), vanilla ES modules, no build step for the site.
- **Neuro SAN network** written in the profile's HOCON subset and compiled with
  `build_network.mjs` to resolved JSON.
- **Static HTML/CSS/JavaScript** page (`index.html`, `styles.css`, `script.js`, `site.js`,
  `shelf-data.js`, `site-actions.js`); all state in page memory.
- **GitHub Pages** for HTTPS hosting; Git + GitHub CLI for publishing.
- **Node.js 22** built-in test runner for the 10-test suite; official `conformance/check_site.mjs`
  (headless Chromium) for Stage 1 checks; Playwright + ffmpeg for the recorded browser demo.

### Potential impact

Most "agentic" demos today are server-side agents wired to a business backend. Cocoa's Sweater
Shelf shows the other half of the idea: any static, ordinary website can publish a manifest and a
small network so that a visitor's browser runs the agents, the agents use the page's own
operations as tools, and the page stays in control of what is read, what is written and what
needs a human "yes". For small businesses, personal pages and community sites that cannot run an
agent backend, this pattern adds an assistant that is grounded in the real page, with no server,
no API keys embedded in the page and no visitor data leaving the tab. The action bridge lets
other agent sites ask this site's public facts, pointing toward an interoperable agentic web
where sites carry their own capabilities.

### What was built for this challenge / prior work

The site, agent network, actions, tests and submission assets were created on 28 December 2026
for this challenge, on top of the official Apache-2.0 reference runtime and templates. No
pre-existing product was submitted. The sweater "Cocoa" concept is reused as a brand theme only;
this site does not call Cocoa's server or touch any other project.

### Otari notes (optional)

- **Account email:** _user to fill in with the email of their Otari account (if they use one)._
- **Feedback:** _user to add 1–2 sentences about their experience with Otari (optional)._
- **API key / real-model check:** the environment used to build and verify this entry had no
  Otari key. The official check therefore reported `P2 page.model` as INFO ("skipped the real
  model request"). Every other Stage 1 check passed. To close P2 locally:

  ```sh
  CONFORMANCE_OTARI_API_KEY=otk_... node conformance/check_site.mjs \
    https://galuh1300d.github.io/cocoa-sweater-shelf/ --chrome "<path to Chrome>"
  ```

  The page sends `POST https://api.otari.ai/api/v1/chat/completions` with model
  `alibaba/qwen3.8-flash`, `stream: true` and the network's tools; a visitor can also connect
  with the built-in **Connect with Otari (US/EU)** buttons in ⚙ AI model settings.

## Rule checklist (Cognizant Open Agentic Web Challenge)

- [x] **Original work created after 11 Nov 2026** (built 28 Dec 2026); prior upstream runtime is
      Apache-2.0 and attributed in `README.md`, `runtime/LICENSE.txt` and `LICENSE`.
- [x] **Public HTTPS site with public agent files, runtime, UI and actions** —
      https://galuh1300d.github.io/cocoa-sweater-shelf/ (verified HTTP 200 + CORS + `check_site.mjs`).
- [x] **Valid MVP Profile 0.3 conformance** — Stage 1 official check: **PASS** (S1, S2, M1–M5,
      L1, N1–N12, F1, R1, P1, P3–P6; P2 INFO due to no Otari key in this environment).
- [x] **Text description ready** — this file.
- [x] **Demo video < 2 minutes, recorded in a browser, 1280×720/1440×900, 30 fps, H.264 + AAC** —
      `demo/agentic-web-demo.mp4` (duration, resolution and codecs verified with `ffprobe`; see
      `demo/ffprobe.txt`). The checked-in recording uses burned-in captions and a narration track
      generated with macOS `say`, with model replies from a scripted stand-in model (no Otari key);
      the on-screen captions say so. **The challenge rules ask the entrant to narrate the video in
      their own voice — re-record or re-narrate before uploading if required.**
- [x] **At least one screenshot** — see screenshots in `demo/screenshots/`.
- [ ] **Video uploaded to a public YouTube (or Youku) URL** — user-only (needs Google account).
- [ ] **Devpost account, Join Hackathon, final Submit** — user-only (needs Devpost login).
- [ ] **Optional: Otari account email + 1–2 sentences feedback, and/or real-model check with
      `CONFORMANCE_OTARI_API_KEY`** — user-only (needs Otari account/key).
- [x] **No paid resources, no sponsor funding, no secrets committed** — static GitHub Pages, free
      tier; F1 (no API key in public files) passes; repo contains no credentials.
- [x] **Other repositories untouched** — `hackmas-cocoa` and `hackmas-cocoa-inside-out` were not
      modified; this entry lives in its own standalone public repository.

## Suggested Devpost fields

- **Title:** Cocoa's Sweater Shelf — a browser-run agentic website
- **Tagline:** A static site whose two-agent network runs in your browser, reads the real page,
  knits memories, and asks before irreversible knots.
- **Built with:** JavaScript, HTML, CSS, Open Agentic Web MVP Profile 0.3, Neuro SAN HOCON,
  reference browser runtime, GitHub Pages, Node.js, Playwright, ffmpeg, Otari (BYOK router).
- **"Try it out" links:** live site + GitHub repository above.
- **Video demo URL:** _paste the YouTube URL after uploading `demo/agentic-web-demo.mp4`._
- **Gallery images:** `demo/screenshots/*.png`.
