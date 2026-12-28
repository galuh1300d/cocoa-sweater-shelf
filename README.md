# Cocoa's Sweater Shelf — Open Agentic Web Challenge prototype

A standalone, static "agentic website" prototype built for the Cognizant **Open Agentic Web
Challenge** (Devpost). It is a browser-only sibling of Cocoa's sweater concept: a visitor can
ask the assistant what is on the sweater, knit a memory onto it, or schedule a demo reminder
that needs confirmation. All state lives in the browser tab; nothing calls Cocoa's server.

This folder is self-contained and does not touch `server.mjs`, `lib/`, `public/` or
`scripts/test.mjs`.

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
| `LICENSE` | Apache-2.0 license of the upstream project this bundle borrows from. |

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
node skills/agentify-website/scripts/build_network.mjs <path>/agentic-web/cocoa_shelf.hocon \
  --manifest <path>/agentic-web/agent-manifest.json --check

# serve locally with the CORS headers a static host should send
node skills/agentify-website/scripts/serve_site.mjs <path>/agentic-web --host 127.0.0.1 --port 8099

# official Stage 1 conformance check (files + headless Chrome page check)
node conformance/check_site.mjs http://127.0.0.1:8099/ --local-site --scripted-only \
  --chrome "<path to Chrome/Chromium>"
```

### Results on 28 Dec 2026

- `node --test tests/*.test.mjs`: **10/10 pass**.
- `build_network.mjs --check`: **OK**, generated files up to date.
- `conformance/check_site.mjs --local-site --scripted-only`: **Result: PASS** — all file checks
  (S1, M1–M5, L1, N1–N12, F1, R1) and all page checks (P1, P3–P6) pass; P2 is INFO because the
  real model request is skipped with `--scripted-only`; S2 WARN only because the local server is
  `http` (the published site must be `https`).

## Not done here (needs the user)

- Deploy to a public **HTTPS** host that sends `Access-Control-Allow-Origin: *` on
  `agent-manifest.json`, the network file, `links.json`, `agent-mcp.json`, `.well-known/*`
  and `runtime/sandbox-worker.js` CSP (see `references/bundle_and_hosting.md` in the upstream
  repo / `serve_site.mjs` for exact headers). Do not touch the Cocoa Fly.io Sprite for this.
- Run the real-model check with `CONFORMANCE_OTARI_API_KEY` and/or an Otari account.
- Record the <2-minute English demo video (in a browser, entrant speaking), screenshots and
  text description; submit on Devpost.
