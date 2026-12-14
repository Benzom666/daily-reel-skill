---
name: daily-reel
description: Make today's short vertical reel (1080x1920) for Instagram, TikTok, YouTube Shorts or X, in a different film style each day: one of the 88 code-made styles of the Lemo-Opuscar library (paper pop-up, ukiyo-e, blueprint, pixel game, oil paint, neon…), with voiceover, burned-in captions and music, all free and local. Also has a quick template mode for low-usage days. Use this whenever the user asks to make today's reel, a daily video, a short, a reel or TikTok about some topic, "make another one", wants a new style each day, or runs /daily-reel, even if they don't name the library.
---

# Daily reel

Each day gets a **new film style**, so the channel never looks like the same template with new words. The styles come from the Lemo-Opuscar library at `~/lemo-opuscar` (already installed, with core, voice and music packages). Its guides are how the films stay good, so follow them. This skill adds only what a daily reel needs on top.

## The bar: a real, directed short film, not a slideshow

Every reel, including news reels and topic requests, must work as a **directed short film**. A list of cards over a spinning model is not acceptable. Before any code, write `treatment.md` in the project folder covering the following:

- **A story with a shape.** It has a hook in the first 2 s, a rising middle, a **turn** (a surprise, a reveal or a twist), and a payoff that calls back to the hook. One idea per shot, and every line earns its place.
- **Characters.** At least one recurring character the viewer follows, such as a narrator figure, a mascot, a little robot, an astronaut, a detective or a crowd of people. Build them in Sculta as body parts the scene can rig (head, torso, arms and legs as separate named parts). Animate them so they walk, turn, point, jump, react and blink. Give each character a clear silhouette and a simple face (eyes at least). Characters must be original, never third-party ones.
- **Motion in every shot.** Objects move with purpose: they fall, race, collide, grow, explode into pieces, orbit, or stack. Physics or easing beats sliding in. Nothing sits still for more than about 1.5 s.
- **Cinematography.** Plan a camera move per shot (dolly, push-in, orbit, whip-pan, crane or rack focus), plus at least one cut on action and one big reveal or pull-back. Vary shot size: wide, medium and close-up.
- **Sound.** Narration, a score that follows the arc, and synthesised SFX on every impact, whoosh and reveal.
- **Word-timed hits.** Stamps, numbers, impacts and character reactions land on the spoken word, not at line starts.

**Skills to use together** (load each one as you reach its step):
1. `make-the-film`: the overall method (brief, treatment, look check, review).
2. `cinematic-film` (`~/.claude/skills/cinematic-film`, Python in its `.venv/bin/python`): story shapes (`references/story.md`), the beat table (`make_beats.py`), word timing, SFX (`build_sfx.py`), the mix and caption burn. For news, history, true crime, conspiracies and explainers, use its evidence-board or documentary language (photos as recreations or illustrations, stamps, red string, maps, counters), staged in 3D with characters. Its approval gates are skipped for daily reels; do the self-review yourself.
3. `lemo-opuscar`: the day's visual style (palette, texture, type, finish).
4. **Sculta**: every character, prop and set (see the overrides below).

Review the stills **as a viewer scrolling at speed**. Does a character move in frame one? Does each shot have one clear subject and some motion? Is there a moment worth rewatching? If not, fix it before delivering.

**Mode.** Always make a directed style film. Use the quick template only when the user explicitly says "quick" or that they're short on usage. Never pick it yourself for speed. A quick one uses the shared template instead: read `references/template-mode.md` and stop reading here. A style film is a real piece of creative coding, roughly 100–250k tokens. That's the point: it turns otherwise-unused usage into a one-off film. The quick template costs 5–10k but every video looks alike.

## Style film

1. **Topic.** Use the user's topic if they gave one. Otherwise take the first unchecked line in `~/Projects/reels/topics.md` and tick it with today's date. Glance at the last 10 lines of `~/Projects/reels/log.md` so the topic isn't a repeat. Then pick the **viral concept** from `references/viral-concepts.md` that fits the topic best and build the film around it (the simulation, race, comparison or loop is the film; the style is its look). When the backlog runs low, add new topics in the same spirit: big visual "what if", "how much is", "which one wins", "X years in 30 seconds".
2. **Style.** Use the user's style if they named one, as a slug or name from `~/Projects/reels/styles.tsv`. Otherwise run `~/Projects/reels/next-style`. It prints the next style not used in the last 60 films and not in the same category as yesterday's. Pass a category to it if the topic clearly fits one, for example `./next-style "data & maps"`. If the style truly can't carry the topic, run it again for another.
3. **Follow the library.** Read `~/lemo-opuscar/AGENTS.md`, then the `DIRECTOR.md` and `TECHNIQUE.md` sections it sends you to, and `styles/<slug>/STYLE.md`. Make the film the way they say: treatment, look check, voice, score, animation, mix, review, one fix round. Run tools from `~/lemo-opuscar` with the project's absolute path. Fetch demo source only after the treatment, with `sh ~/.claude/skills/lemo-opuscar/scripts/setup.sh demo <slug>`, and read only the files whose technique you need.
4. **Daily-reel overrides.** Where these differ from the library's defaults, these win:
   - **No questions.** This may run unattended overnight, so fill every gap yourself: English, Kokoro voice, no storyboard, no user material. Then go.
   - **Vertical.** Pass `--size 1080x1920` to every render tool and lay pages out from `innerWidth` × `innerHeight`. Keep important text and action out of the bottom 22% and the right 12%, where the platforms' buttons and captions sit.
   - **Short.** Aim for 30–60 seconds and 5–9 shots (the news reel is about 60 s). Hook in the first 2 seconds: a striking image and a line that makes people stay. End on a clear payoff or call to action, like "follow for more" or "save this".
   - **Captions.** Burn them in large and readable on a phone, styled the way the style says. Narration carries the topic, so write it for the ear: short sentences, no jargon.
   - **Project folder.** Use `~/Projects/reels/films/<YYYY-MM-DD>-<slug>/`.
   - **Use Sculta a lot.** Every film, news reels and quick-template reels included, must have real Sculta 3D, not just text and 2D. Aim for at least one hero model, plus props for the main shots, e.g. a globe for news, a rocket and moon for space, an eye for conspiracies, or coins for money. Several detailed models (5–15 parts, metal and glossy materials) beat one plain sphere. In template mode, always fill `model` with 4–8 parts and never leave it out.
   - **3D with Sculta.** Any 3D object (props, pieces, buildings, creatures, marbles, obstacles) is modelled in code with Sculta: write `models/<name>.sculta`, build it with `npx -y sculta-3d@0.4.6 eval --strict --scene --out models/<name>.glb models/<name>.sculta`, load the GLB in three.js with `GLTFLoader`. Run `npx -y sculta-3d@0.4.6 spec` once for the syntax. Example: `~/Projects/reels/films/2026-12-09-same-population/` (`models/set.sculta`, `film.js`). Credit it in `CREDITS`.
   - **Copyright.** DIRECTOR.md §12 applies. No third-party logos, characters or trademarks. Never use Anthropic's Clawd character.
5. **Deliver.** Copy the final film to `~/Projects/reels/out/<YYYY-MM-DD>-<slug>.mp4`. Append one line to `~/Projects/reels/log.md`: `- <date> | <folder name> | <title> | style:<style-slug> | out/<file>.mp4`. The style tag is how tomorrow's pick avoids repeats. Also write `~/Projects/reels/out/<YYYY-MM-DD>-<slug>.post.json`: `{"title": "<≤90 chars, hooky>", "caption": "<1–2 short sentences + call to action>", "hashtags": ["#shorts", ...5–8 relevant tags]}`; the 9 am poster publishes it with the film. Then tell the user the topic, style and file path in two or three lines, and run `open <file>` if they're at the computer.

If a step fails, fix the cause and continue. Stop to ask only for something you truly can't decide or get yourself.

## Every day: a 24-hour news reel

Besides the style film, make **one "Everything that happened in the last 24 hours" reel every day**, including unattended nightly runs. It gets posted too.

1. **News.** Run WebSearch (mode `extended`) for today's top news, and separately for what's viral, trending or controversial online. Use 8–12 stories across world, US and online/viral. Use only facts that two results agree on. Leave out anything disputed or that looks like a hoax, such as death rumours. Don't add opinions, and don't put text on screen that a person could take as a claim the sources don't make.
2. **Style.** Make it a **style film** in a different style from every earlier news reel and from today's other film. Run `~/Projects/reels/next-style`, or run it again if the pick matches today's other film's style. Follow the Style film steps and overrides above, with these exceptions: the length is **about 60 seconds** (roughly 145–155 spoken words), with 4–7 shots grouped as world, USA and viral, plus a CTA "follow so you never miss a day". If usage is short, fall back to the quick template (`references/template-mode.md`, example `specs/2026-12-09-last-24-hours.json`), and pick a palette and voice that differ from the previous news reel.
3. **Deliver** it like any film: `films/<date>-news-24h/`, `out/<date>-news-24h.mp4`, a log line with its `style:` tag, and `out/<date>-news-24h.post.json` with the hashtags `#news #breakingnews #viral #trending`. The poster sends the fresh news reel first and then the other films, oldest first, one per slot (9:00, 13:00 and 18:00).

## Once a week: a free film

On Sundays, or when the user asks for "something different", skip the library and make a film in no existing style. Use the `make-the-film` skill's method and the same daily-reel overrides. Tag the log line `style:free`.
