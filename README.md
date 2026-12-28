# Cocoa's Sweater Shelf — Open Agentic Web Challenge prototype

**Live site:** <https://galuh1300d.github.io/cocoa-sweater-shelf/>  
**Source:** <https://github.com/galuh1300d/cocoa-sweater-shelf>  
**Demo video:** [`demo/agentic-web-demo.mp4`](demo/agentic-web-demo.mp4) (under 2 minutes)  
**Devpost submission text:** [`SUBMISSION.md`](SUBMISSION.md)

A standalone, static "agentic website" prototype built for the Cognizant **Open Agentic Web
Challenge** (Devpost). It is a browser-only sibling of Cocoa's sweater concept: a visitor can
ask the assistant what is on the sweater, knit a memory onto it, or schedule a demo reminder
that needs confirmation. All state lives in the browser tab; nothing calls Cocoa's server.

This repository is self-contained. It hosts on any static HTTPS server: the page, runtime,
manifest, resolved network and discovery files all use relative URLs, so it works at a
domain root or under a project subpath such as GitHub Pages.

## What is in here

| File | Purpose |
| --- | --- |
| `index.html`, `styles.css` | Static page: sweater, memory form, reminder form, assistant mount, AI model settings. |
| `script.js` | `App`: the page state and operations shared by the forms and the agent actions. |
| `shelf-data.js` | Palette, reminder-time options, limits and public page facts. |
| `site-actions.js` | Site actions registered with the runtime: `get_shelf_state` (read), `add_memory` (write), `knit_reminder` (irreversible, confirmed). |
| `site.js` | Boots the browser runtime, greeting, confirmation dialog words and review details. |
| `cocoa_shelf.hocon` | Source Neuro SAN network definition (2 agents: `cocoa_shelf_assistant` → `reminder_keeper`). |
| `cocoa_shelf.network.json` | Resolved, data-only network built from the HOCON by `build_network.mjs`. |
| `agent-manifest.json` | Public manifest: network, front agent, HOCON path, LLM router, peer policy, linking, actions. |
| `links.json`, `agent-mcp.json`, `.well-known/*` | Generated discovery and linking metadata. |
| `bridge/` | Action bridge sharing only the public read (`get_shelf_state`) with other agent sites. |
| `runtime/` | Reference browser runtime, copied unmodified from `cognizant-ai-labs/agentic-web` (Apache-2.0; see `runtime/LICENSE.txt`). |
| `tests/` | Node test suite driving the real runtime and page code with a scripted model. |
| `.nojekyll` | Tells GitHub Pages to serve every file as-is, including `.well-known/`. |
| `LICENSE` | Apache-2.0 license of the upstream project this bundle borrows from. |
| `SUBMISSION.md` | Devpost description, criteria mapping, rule checklist and links. |
| `demo/` | Recorded browser demo video and its script. |

## Deploy (GitHub Pages)

The site is published from `main` at the repository root:

<https://galuh1300d.github.io/cocoa-sweater-shelf/>

GitHub Pages serves the files over HTTPS with `Access-Control-Allow-Origin: *` on the public
JSON, `.well-known/` and runtime files (verified with `curl -I` on `agent-manifest.json` and
`runtime/sandbox-worker.js`). The one hosting header GitHub Pages does not send is the
`Content-Security-Policy` for `runtime/sandbox-worker.js`; this site defines no coded tools,
so the sandbox worker is never needed, and the official conformance check passes on the live
URL. If coded tools are added later, move to a host that can send that header (Netlify,
Cloudflare Pages or similar with a `_headers` file).

Relative URLs are used throughout the manifest, network file, links and bridge, so the
subpath `/cocoa-sweater-shelf/` needs no rewrite. `links.json` is `browser-local` and has no
bound partners because this site calls no partner network.

## Provenance

Built on 28 Dec 2026 against `github.com/cognizant-ai-labs/agentic-web` at commit
`a5efcf59148eebb7f37a97874532f9f6d03637df` (MVP Profile 0.3, 18 Nov 2026, Apache-2.0):

- `runtime/` is copied unmodified from `skills/agentify-website/runtime/`.
- `tests/stub_*.mjs` and `tests/scripted_model.mjs` are copied from the skill's test templates.
- `site-actions.js`, `script.js`, `shelf-data.js`, `site.js`, `cocoa_shelf.hocon`, `index.html`
  and `styles.css` are written for this demo, following the skill's guidance and templates.

## Run and check locally

```sh
# from this folder: unit/integration tests (no LLM, no key)
node --test tests/*.test.mjs

# from a clone of cognizant-ai-labs/agentic-web: build/validate public files
node skills/agentify-website/scripts/build_network.mjs <path>/cocoa-sweater-shelf/cocoa_shelf.hocon \
  --manifest <path>/cocoa-sweater-shelf/agent-manifest.json --check

# serve locally with the CORS headers a static host should send
node skills/agentify-website/scripts/serve_site.mjs <path>/cocoa-sweater-shelf --host 127.0.0.1 --port 8099

# official Stage 1 conformance check (files + headless Chrome page check)
node conformance/check_site.mjs http://127.0.0.1:8099/ --local-site --scripted-only \
  --chrome "<path to Chrome/Chromium>"

# official Stage 1 conformance check against the live public HTTPS site
node conformance/check_site.mjs https://galuh1300d.github.io/cocoa-sweater-shelf/ \
  --chrome "<path to Chrome/Chromium>"
```

### Results

- `node --test tests/*.test.mjs`: **10/10 pass**.
- `build_network.mjs --check`: **OK**, generated files up to date.
- `conformance/check_site.mjs` against `http://127.0.0.1:8099/ --local-site --scripted-only`:
  **Result: PASS** (S2 WARN only because the local server is `http`; P2 INFO because the real
  model request is skipped with `--scripted-only`).
- `conformance/check_site.mjs` against the public HTTPS URL
  `https://galuh1300d.github.io/cocoa-sweater-shelf/`: **Result: PASS**; all file checks
  (S1, S2, M1–M5, L1, N1–N12, F1, R1) and page checks (P1, P3–P6) pass. P2 is INFO because
  no `CONFORMANCE_OTARI_API_KEY` was available, so the one real-model request was skipped.
  See `demo/conformance-public-https.txt` for the full report.

## Not done here (needs the user)

- Upload the demo video to a public YouTube link and paste it into Devpost.
- Optionally sign in to Otari, keep the account email and 1–2 feedback sentences ready, and
  run the real-model check with `CONFORMANCE_OTARI_API_KEY=... node conformance/check_site.mjs
  https://galuh1300d.github.io/cocoa-sweater-shelf/`.
- Submit the Devpost entry before **11 Jan 2027 23:00 WIB** using `SUBMISSION.md`; gallery
  screenshots of the live page are in `demo/screenshots/`.
