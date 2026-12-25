# Game architecture

The browser entry point is `index.html`; `Game.html` is the frozen original baseline. Use a local HTTP server to run the modular version.

## Responsibilities

- `game.js`: shared state, initialization, fixed 60 Hz simulation loop and scene dispatch.
- `scenes/`: Awakening, continuous world and Chamber of Balance; scene-specific puzzle logic remains here.
- `inner-balance.js` and `inner-balance-render.js`: meditation simulation and presentation.
- `systems/`: Force casting and strain, player movement, rock collision and pillar/swing mechanisms. World and chamber movement remain separate to preserve behavior.
- `render/`: character/cape, lighting, wind, Force visuals and drawing primitives.
- `audio.js`, `input.js`, `dev-tools.js`: audio, input registration and test navigation.
- `assets/embedded.js`: original embedded image data.

## Dependency constraints

Classic scripts share lexical global state; these are responsibility boundaries, not independent ES modules. Preserve script loading order in index.html. Do not initialize functions that read game state before game.js initializes it. Scene-specific physics are intentionally not unified.

## Validation

CI checks JavaScript syntax, exact reverse reconstruction of the frozen baseline, and Chromium smoke tests plus deterministic Force/collision checks. The reconstruction check is a migration guard, not a permanent gameplay requirement: deliberately retire it when approved gameplay changes begin. Keep runtime tests and expand them. Manual visual and puzzle playtests remain required; see PLAYTEST.md.

## Branch policy

Technical changes merge into develop only after successful checks. Gameplay changes and main releases require user approval.
