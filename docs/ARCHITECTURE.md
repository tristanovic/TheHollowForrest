# Game architecture

The browser entry point is `index.html`. The modular game runs directly from disk or over HTTP. `Game.html` is the frozen original baseline.

## Responsibilities

- `game.js`: shared state, initialization, fixed 60 Hz simulation loop and scene dispatch.
- `scenes/`: Awakening, continuous world and Chamber of Balance; scene-specific puzzle logic remains here.
- `inner-balance.js` and `inner-balance-render.js`: meditation simulation and presentation.
- `systems/`: Force casting and strain, player movement, rock collision and pillar/swing mechanisms. World and chamber movement remain separate to preserve behavior.
- `render/`: character/cape, lighting, wind, Force visuals and drawing primitives. The Awakening choreography and locomotion use the same articulated pose renderer and cape simulation. Player physics supplies displacement, contact and velocity for the walk and jump poses.
- `music.js`: area cue selection, buffered soundtrack crossfades and effects-driven music gain.
- `audio.js`, `input.js`, `dev-tools.js`: sound effects, input registration and test navigation.
- `assets/audio/`: the runtime music and Force samples ship as lossless FLAC data in classic asset scripts so they load on demand from disk and over HTTP. The Force WAVs are source exports. The playable area tracks include a rendered overlap and loop from two seconds to the end of the decoded buffer. Awakening starts once and hands off to the first area cue.
- `assets/embedded.js`: original embedded image data.

## Dependency constraints

Classic scripts share lexical global state; these are responsibility boundaries, not independent ES modules. Preserve script loading order in index.html. Do not initialize functions that read game state before game.js initializes it. Scene-specific physics are intentionally not unified.

## Validation

CI checks JavaScript syntax, exact reverse reconstruction of the frozen baseline, and Chromium smoke tests plus deterministic Force/collision checks. The reconstruction check is a migration guard, not a permanent gameplay requirement: deliberately retire it when approved gameplay changes begin. Keep runtime tests and expand them. Manual visual and puzzle playtests remain required; see PLAYTEST.md.

## Branch policy

Technical changes merge into develop only after successful checks. Gameplay changes and main releases require user approval.
