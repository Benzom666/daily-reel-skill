# daily-reel — a Claude Code skill

Make a short vertical reel (1080x1920) every day for Instagram, TikTok, YouTube Shorts or X, in a different film style each time. You get voiceover, burned-in captions and music. Everything is free and runs locally.

## Install

```bash
git clone https://github.com/Benzom666/daily-reel-skill
cp -R daily-reel-skill/skill ~/.claude/skills/daily-reel
cp -R daily-reel-skill/reels ~/Projects/reels
cd ~/Projects/reels && npm install
```

Then, in Claude Code, run `/daily-reel` or just say "make today's reel about <topic>".

## Requirements

- [Claude Code](https://claude.com/claude-code)
- Node 20+, Python 3, ffmpeg
- Style films use the [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) library and the `lemo-opuscar` and `cinematic-film` skills. The skill tells Claude how to set them up.
- Quick template mode (`./make specs/example.json`) uses only this repo, plus Remotion, whisper.cpp and Sculta, which download on first run.

Note: Remotion is free for individuals and small teams. Larger companies need a [Remotion license](https://www.remotion.dev/license).

## Layout

- `skill/`: the skill itself (`SKILL.md` and references)
- `reels/`: the render toolkit the skill expects at `~/Projects/reels` (`make`, `next-style`, `styles.tsv`, Remotion source)
