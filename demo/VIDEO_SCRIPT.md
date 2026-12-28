# Demo video script — Cocoa's Sweater Shelf

Final file: [`agentic-web-demo.mp4`](agentic-web-demo.mp4) — 1440×900, 30 fps, H.264 (yuv420p) + AAC stereo 44.1 kHz,
112.25 s (< 2 minutes), 11.7 MB.

## How it was recorded

- Real headless Chromium (Playwright, `chromium-1255`) opened the **live GitHub Pages URL**
  https://galuh1300d.github.io/cocoa-sweater-shelf/ and drove the page with real clicks and typing:
  open ⚙ AI model settings, enter a stand-in key and router/model, Save and start, send the three
  chat messages, click **Don't knit it** in the page's confirmation dialog, then send the request
  again and click **Knit the reminder**, then scroll the page to show the updated sweater and knot.
- The recording was captured at 1440×900, 30 fps (WebM VP8/VP9) and transcoded once with ffmpeg
  `libx264` + `aac` to MP4.
- **Model stand-in, not a real LLM:** no Otari key was available in the build environment, so model
  responses came from a small scripted OpenAI-compatible stand-in model injected into the browser
  request path (the scripted model only returns tool calls / text; it lives in the recording
  script, not in the site). The reference runtime, network validation, agents, tool execution,
  confirmation dialog and page DOM updates are the real site code. Burned-in captions state this
  ("scripted stand-in model; runtime, agents and site actions are real").
- **Narration:** synthetic voice generated with macOS `say` (voice Samantha) and burned-in English
  captions at the bottom of every scene. The challenge asks entrants to narrate in their own voice
  where possible — re-record or re-narrate with your own voice before uploading to YouTube if you
  want to satisfy that strictly.
- No browser, server or node process is left running; frames, audio clips, scripted-model helper
  and temporary Playwright install were removed after encoding.

## Scenes (timeline in the final file)

| Time | Scene | Narration (synthetic voice + captions) |
| --- | --- | --- |
| -1:55.1 | Opening — the static site and MVP Profile 0.3 | This is Cocoa's Sweater Shelf, a static website live on GitHub Pages. It follows the Open Agentic Web MVP profile, version zero point three: a public manifest, a resolved agent network, and a browser runtime, with no server behind the page. |
| 0:11.0 | Manifest, network and BYOK settings (scripted stand-in model disclosed) | The page publishes its agent manifest and a two-agent network. The visitor brings their own model key, stored in the browser and sent only to the chosen model router. For this recording, a scripted stand-in answers in place of a real model; the runtime, agents and page actions are real. |
| 0:27.1 | Read action — website_get_shelf_state | First question: what is on the sweater? The front agent calls website get shelf state, a read action that returns the page's real state: the yarn palette, limits and current memories. Its answer comes only from that tool result. |
| 0:40.4 | Reversible write — website_add_memory (memory appears on the sweater) | Next, knit a memory: We walked home in the first snow. Use Berry. The agent calls website add memory, a reversible write. The sweater on the page updates right away with a new Berry card, and the shelf version moves up. |
| 0:53.9 | Handoff to reminder_keeper — irreversible website_knit_reminder, dialog declined | Now a reminder: remind me tomorrow evening to call Ibu about the recipe. The front agent hands off to the second agent, reminder keeper. It reads the current shelf version, then calls website knit reminder, an irreversible action. The page asks the visitor to confirm first. Decline, and nothing changes. |
| 1:12.1 | Confirmed → knot knitted | Ask again, and this time confirm in the dialog. The reminder knot is knitted onto the sweater, and both agents report the receipt. Two agents, three site actions: one read, one reversible write, and one irreversible action that always asks first. |
| 1:26.4 | Reveal — page state after confirmation | On the page, the sweater now shows the Berry memory, and the cuff holds one knot for tomorrow evening. Demo only: no notification is sent. |
| 1:38.0 | Closing — conformance and links | Cocoa's Sweater Shelf passed the official Stage One conformance check on its public HTTPS URL. The live site and source code are linked below. |

## What the viewer sees

1. **Hero** — "A sweater that remembers you." The page states it is a static demo; memories and
   reminders live only in the tab and no real notification is sent.
2. **⚙ AI model settings** — "AI model active (BYOK)". A stand-in key is typed; the card says the
   key stays in this browser, and the status becomes "Assistant connected to this page."
3. **Read** — visitor: "What is on the sweater right now, and what yarn colours do you have?"
   `cocoa_shelf_assistant` calls `website_get_shelf_state`; the answer lists the palette, limits, zero memories and zero knots from the tool result.
4. **Write** — visitor: "Knit a memory: We walked home in the first snow. Use Berry." The agent calls
   `website_add_memory`; a Berry card appears on the sweater and "Memories 1 / 24" updates (version 0 → 1).
5. **Irreversible** — visitor: "Remind me tomorrow evening to call Ibu about the recipe." The front
   agent hands off to `reminder_keeper`, which calls `website_knit_reminder`. The page's own dialog
   ("Knit this reminder onto the sweater?") opens, showing Reminder / When / After confirming and
   Technical details. First time: **Don't knit it** → "Nothing changed on the shelf."
6. **Confirm** — the same request is sent again; this time **Knit the reminder** is clicked. The
   knot "Call Ibu about the recipe · tomorrow evening" appears in the cuff, "Reminders 1 / 12",
   shelf version 2, and both agents report the receipt (status: succeeded).
7. **Closing** — the live HTTPS URL and the GitHub repository URL; official Stage 1 check PASS on
   the public URL, with P2 (real Otari model) left as INFO because no Otari key was set.

## Reproduce the recording

The recording script is not committed (it contains a fake stand-in key and a scripted model).
To reproduce manually: open the live site, open ⚙ AI model settings, enter an Otari key (or any
OpenAI-compatible router), Save and start, then send the three messages above.
