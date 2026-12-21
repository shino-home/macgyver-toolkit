# BANG game development notes

## Current scope
- Keep the existing browser UI and LAN/WebRTC multiplayer behavior unchanged.
- AI decision logic lives in `js/bang-ai.js`, loaded before the main game script.
- Rule regression tests use Node's built-in test runner and extract the actual rule functions from `bang.html`.

## Run tests
From the repository root with Node.js 18+:

```sh
node --test tests/bang-rules.test.js tests/bang-ai.test.js tests/bang-discard-ui.test.js tests/bang-ui-state.test.js
```

No npm dependencies are required.

## UI stability helpers
- `js/bang-ui-state.js`: tested chat scroll preservation and host-only idle-player decisions.
- `tests/bang-ui-state.test.js`: focused regression tests for those UI state rules.

## Layout (incremental, safe refactor)
- `bang.html`: current game host, game rules, rendering, and multiplayer. The large existing page remains the runtime entry point for now.
- `js/bang-ai.js`: independent, unit-testable strategic AI.
- `tests/bang-rules.test.js`: rule regression checks against the source functions in the HTML.
- `tests/bang-ai.test.js`: synthetic-state tests for AI decisions.

This is intentionally an incremental separation. Network code and UI are not moved or changed in this pass.


## Stability follow-up (Dec 2026)
- Chat opens at the latest message; host view includes a bounded 300-line full log viewer.
- Host lobby copies a room-code invite URL. Room-code normalization warns on I/O ambiguity.
- Duplicate player names are rejected unless the connection presents the same stable client token.
- Host start warns if human seats are disconnected; connected spectators are promoted into the next round's human roster.
- UI helper tests cover timer takeover, spectator promotion, duplicate-name checks, chat scroll and room-code typo handling.
