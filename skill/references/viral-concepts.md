# Viral AI-coded video concepts

Pick the one that fits today's topic; it decides what happens on screen. Everything stays deterministic (seeded, a pure function of `t`), rendered in the day's style, vertical, 20–35 s. Physics and learning runs are simulated ahead (in the page or a script, seeded) and played back, so any frame renders alone.

1. **Satisfying physics** — bouncing balls, rotating obstacles, multiplying objects, impossible mazes. Hook: "Every time the ball hits a wall, it doubles." Tools: Matter.js or Rapier, or a hand-written 2D solver.
2. **Country marble races** — Canada vs India vs USA on a randomized obstacle course, unpredictable winner. Tools: three.js + Rapier; marbles and track pieces in Sculta. Flags as plain colour stripes, no logos.
3. **AI learning simulations** — creatures or agents learning a maze, obstacle or puzzle over generations. Hook: "I gave 100 AI agents one simple objective." Tools: a small seeded neuro-evolution (NEAT-style) run offline in Python, positions saved to JSON, replayed in the page.
4. **Animated data comparisons** — richest companies, population, tech adoption, history. Verified data only, sources in `FACTS.md`. Tools: D3 or Canvas; company names as text, never their logos.
5. **Infinite satisfying loops** — fractals, particles, procedural art, hypnotic loops that end where they start. Tools: GLSL, three.js, p5-style Canvas.
6. **Musical physics** — collisions play notes; the score *is* the simulation's collision events (from `window.EV`) through the sampler or synthesis.
7. **Civilization simulations** — procedural civilizations that grow, trade and compete; cellular automata or agent grids, seeded.

Hooks that work: a question with a visual answer ("Which ball escapes first?"), a scale shock ("$1 billion, visually"), a challenge ("100 agents, 1 goal"). End on the reveal plus "follow for more" / "comment your guess".
