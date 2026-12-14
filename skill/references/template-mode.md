# Quick template mode

Use this only when the user asks for a quick reel or is short on usage. Claude writes one spec file and runs one command. That costs about 5–10k tokens, but every video shares one look.

1. Write `~/Projects/reels/specs/<YYYY-MM-DD>-<short-slug>.json`. Copy the structure of `specs/2026-12-09-zero-dollar-reel.json`.
2. Run `~/Projects/reels/make specs/<file>.json`. It takes about 1 minute, prints `video`, `preview` and `warnings`, and adds the video to log.md itself.
3. Look at the `preview` image once. Re-run only for real problems.

Don't read or edit `src/` or `scripts/` unless `./make` fails there.

## Spec fields

| Field | Notes |
|---|---|
| `title` | For the log. |
| `script` | The voiceover, 35–55 words, which runs about 15–20 s. Write it the way it's spoken: "zero dollars", not "$0"; "three tips", not "3 tips". Symbols and digits make the captions mismatch. Hook in the first sentence. |
| `voice` | Kokoro voice. US: `af_heart` (default, best), `af_bella`, `af_nicole`, `am_michael`, `am_fenrir`, `am_puck`. UK: `bf_emma`, `bm_george`, `bm_fable`. |
| `speed` | Default 1.05. |
| `palette` | `gold`, `cyan`, `magenta`, `lime` or `orange`. |
| `musicSeed` | Any integer; it changes the chords and key. |
| `bpm` | Default 100. |
| `model` | Sculta code as an array of lines (see below), always include one: every reel uses Sculta (4–8 parts, detailed, metallic or glossy). |
| `modelRotate` | `[x, y, z]` degrees. Use `[90,0,0]` for flat objects modeled face-up (coins, badges, plates). Use `[0,0,0]` for upright objects. |
| `scenes` | 3–5 scenes, in script order. |

**Cue words.** Every element appears at the moment a word in the script is spoken. `at`, `bigAt`, `subAt` and items' and lines' `at` each name one word from the script. Capitalization and punctuation are ignored. Scene cues are searched in order through the script. Cues inside a scene are searched from that scene's start. Pick distinctive words, not "the" or "it". The first scene always starts at 0.

**Scene types:**
- `hook`: `kicker` (small line), `big` (giant gradient text, keep it to 1–6 characters like "$0", "3X" or "100%"), `bigAt`, `sub`, `subAt`. Use it as the first scene.
- `list`: `at`, `title`, `items` (2–5 of `{label, note, value, right, at}`, where `right` is a short badge like "$0", "FREE" or "#1"), optional `total` `{label, value, at}`. Captions show automatically under it.
- `statement`: `at`, `pill` (a small label with a glowing dot), `big` (a gradient word), `lines` (`[{text, at, size: "m"|"l"}]`). Set `"captions": true` only if its text doesn't repeat the voiceover.
- `cta`: `at`, `big` (e.g. "FOLLOW" or "SAVE THIS"), `sub`, `subAt`. Use it as the last scene.

Keep on-screen text short and punchy. It's display type, not sentences, and it auto-shrinks to fit on one line.

## 3D model (Sculta)

The model is centered and scaled automatically, then spins and moves between scenes. Write 3–8 parts as `name = primitive | op | mat(...)`. Names starting with `_` are helpers and aren't exported. Run `npx -y sculta-3d@0.4.6 spec` only if you need syntax beyond the example (about 500 tokens).
- Z is up. Useful primitives: `box`, `cyl`, `cone`, `sphere`, `torus`, `revolve([(r,z),...])` for vases, bottles and trophies, `extrude2d([(x,y),...], z0, z1)` for stars, arrows and logos, and `gear(z, m=, h=)`.
- Useful ops: `add`, `cut`, `bevel(top_rim|all, w)`, `radial(n, r=)`, `align(z, min|center|max, v)`, `move`, `rot`.
- Use metallic or glossy materials, for example `mat("gold", color=(1,0.7,0.26), metallic=1, roughness=0.24)`. Studio reflections make metal look premium.
- Don't use `text3d`. Its built-in font is blocky and has no symbols, so put words in the scenes instead. Segment counts max out at 128 for `cyl` and 96 for `torus`.

