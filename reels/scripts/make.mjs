// One command: spec JSON -> voice -> word timings -> 3D model -> music -> render -> preview sheet.
// Usage: ./make specs/<name>.json   (prints a short summary; prints details only when a step fails)
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {installWhisperCpp, downloadWhisperModel, transcribe, toCaptions} from '@remotion/install-whisper-cpp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 60;
const SCULTA = 'sculta-3d@0.4.6';
const WHISPER = {version: '1.5.5', model: 'base.en'};
process.chdir(ROOT);

const specPath = process.argv[2];
if (!specPath) { console.error('usage: ./make specs/<name>.json'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const slug = path.basename(specPath, '.json');
const work = path.join(ROOT, 'work', slug);
fs.mkdirSync(work, {recursive: true});
const warnings = [];
const t0 = Date.now();

const step = (name, cmd, args, opts = {}) => {
  process.stdout.write(`• ${name}… `);
  const s = Date.now();
  try {
    execFileSync(cmd, args, {stdio: 'pipe', maxBuffer: 64 << 20, ...opts});
  } catch (e) {
    console.log('FAILED');
    console.error(String(e.stdout ?? '').slice(-3000), String(e.stderr ?? '').slice(-3000));
    process.exit(1);
  }
  console.log(`${((Date.now() - s) / 1000).toFixed(1)}s`);
};
const probe = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// --- validate
for (const k of ['script', 'scenes']) if (!spec[k]) { console.error(`spec is missing "${k}"`); process.exit(1); }

// 1. Voice (Kokoro, local)
fs.rmSync('public/vo.wav', {force: true});
step('voice', '.venv/bin/python', ['-m', 'mlx_audio.tts.generate', '--model', 'mlx-community/Kokoro-82M-bf16', '--voice', spec.voice ?? 'af_heart',
  '--speed', String(spec.speed ?? 1.05), '--lang_code', spec.voice?.startsWith('b') ? 'b' : 'a', '--text', spec.script,
  '--output_path', 'public', '--file_prefix', 'vo', '--audio_format', 'wav', '--join_audio']);
const voDur = probe('public/vo.wav');

// 2. Word timings (whisper.cpp, local). Text comes from the script, timings from whisper.
process.stdout.write('• captions… ');
let s = Date.now();
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'public/vo.wav', '-ar', '16000', '-ac', '1', `${work}/vo16k.wav`]);
const whisperPath = path.join(ROOT, 'whisper.cpp');
await installWhisperCpp({to: whisperPath, version: WHISPER.version, printOutput: false});
await downloadWhisperModel({model: WHISPER.model, folder: whisperPath, printOutput: false});
const out = await transcribe({inputPath: `${work}/vo16k.wav`, whisperPath, whisperCppVersion: WHISPER.version, model: WHISPER.model, tokenLevelTimestamps: true, printOutput: false});
const {captions} = toCaptions({whisperCppOutput: out});
const heard = [];
for (const c of captions) {
  const raw = c.text;
  if (/^[\s.,!?;:]+$/.test(raw) && heard.length) { heard.at(-1).endMs = Math.max(heard.at(-1).endMs, c.startMs); continue; }
  if (!raw.startsWith(' ') && heard.length) { heard.at(-1).endMs = c.endMs; heard.at(-1).text += raw; continue; }
  if (!raw.trim()) continue;
  heard.push({text: raw.trim(), startMs: c.startMs, endMs: c.endMs});
}
const scriptWords = spec.script.trim().split(/\s+/);
let words;
if (heard.length === scriptWords.length) {
  words = heard.map((w, i) => ({...w, text: scriptWords[i]}));
} else {
  warnings.push(`whisper heard ${heard.length} words, script has ${scriptWords.length}: captions use whisper's spelling. Spell numbers/symbols out in "script" to avoid this.`);
  words = heard;
}
console.log(`${((Date.now() - s) / 1000).toFixed(1)}s`);

// 3. Resolve cue words -> frames. Scene cues are searched in order through the script;
// cues inside a scene are searched in order from that scene's start.
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9$%]/g, '');
const frameOfIdx = (i) => Math.round((words[i].startMs / 1000) * FPS);
const find = (cue, from, label, fallbackIdx) => {
  if (cue === undefined) return fallbackIdx;
  const want = norm(cue);
  for (let i = from; i < words.length; i++) if (norm(words[i].text) === want) return i;
  warnings.push(`cue "${cue}" (${label}) not found after word ${from}; used a fallback time`);
  return Math.min(words.length - 1, fallbackIdx);
};
let ptr = 0;
const scenes = spec.scenes.map((sc, si) => {
  const startIdx = si === 0 && sc.at === undefined ? 0 : find(sc.at, ptr, `scene ${si + 1} at`, ptr);
  ptr = startIdx + 1;
  const f = si === 0 ? 0 : frameOfIdx(startIdx);
  let q = startIdx;
  const inner = (cue, label, def) => {
    if (cue === undefined) return def;
    q = find(cue, q, label, q);
    return frameOfIdx(q);
  };
  if (sc.type === 'hook') {
    const bigF = inner(sc.bigAt, 'hook bigAt', f + 30);
    return {...sc, f, bigF, subF: inner(sc.subAt, 'hook subAt', bigF + 30)};
  }
  if (sc.type === 'list') {
    const items = sc.items.map((it, k) => ({...it, f: inner(it.at, `item ${k + 1}`, f + 8 + k * 30)}));
    return {...sc, f, items, total: sc.total && {...sc.total, f: inner(sc.total.at, 'total', items.at(-1).f + 40)}};
  }
  if (sc.type === 'statement') return {...sc, f, lines: (sc.lines ?? []).map((l, k) => ({...l, f: inner(l.at, `line ${k + 1}`, f + 20 + k * 25)}))};
  if (sc.type === 'cta') return {...sc, f, subF: inner(sc.subAt, 'cta subAt', f + 30)};
  console.error(`unknown scene type "${sc.type}"`);
  process.exit(1);
});
for (let i = 1; i < scenes.length; i++) if (scenes[i].f <= scenes[i - 1].f) warnings.push(`scene ${i + 1} starts before scene ${i} ends; check its "at" cue`);

// 4. 3D model (Sculta, optional)
const hasModel = Array.isArray(spec.model) ? spec.model.length > 0 : !!spec.model;
fs.rmSync('public/model.glb', {force: true});
if (hasModel) {
  const code = Array.isArray(spec.model) ? spec.model.join('\n') : spec.model;
  fs.writeFileSync(`${work}/model.sculta`, code + '\n');
  step('3d model', 'npx', ['-y', SCULTA, 'eval', '--strict', '--scene', '--out', 'public/model.glb', `${work}/model.sculta`]);
}

// 5. Music (original, procedural, seeded so every day sounds different)
const durationSec = voDur + 1.6;
const seed = spec.musicSeed ?? [...slug].reduce((a, c) => a + c.charCodeAt(0), 0);
const bpm = spec.bpm ?? 100;
step('music', '.venv/bin/python', ['scripts/music.py', `${work}/music_raw.wav`, String(durationSec), String(seed), String(bpm)]);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${work}/music_raw.wav`, '-af', 'lowpass=f=5200,aecho=0.8:0.6:60|120:0.25|0.15,loudnorm=I=-20:TP=-2', '-ar', '48000', 'public/music.wav']);

// 6. Data for the template, then render
const durationInFrames = Math.ceil(durationSec * FPS);
fs.mkdirSync('src/generated', {recursive: true});
fs.writeFileSync('src/generated/data.json', JSON.stringify({
  title: spec.title ?? slug, palette: spec.palette ?? 'gold', bpm, durationInFrames, voEndF: Math.round(voDur * FPS),
  hasModel, modelRotate: spec.modelRotate ?? [0, 0, 0], scenes, words,
}, null, 1));
fs.mkdirSync('out', {recursive: true});
const video = `out/${slug}.mp4`;
step('render', 'npx', ['remotion', 'render', 'src/index.ts', 'Reel', video, '--log=error']);

// 7. One small contact sheet (a frame from the middle of each scene) for a cheap visual check.
const shots = scenes.map((sc, i) => ((sc.f + (scenes[i + 1]?.f ?? durationInFrames)) / 2 + 25) / FPS);
shots.forEach((t, i) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', t.toFixed(2), '-i', video, '-frames:v', '1', '-vf', 'scale=240:-1', `${work}/shot${i}.png`]));
const preview = `out/${slug}-preview.jpg`;
execFileSync('ffmpeg', ['-v', 'error', '-y', ...shots.flatMap((_, i) => ['-i', `${work}/shot${i}.png`]), '-filter_complex', `${shots.map((_, i) => `[${i}]`).join('')}hstack=inputs=${shots.length}`, '-q:v', '4', preview]);

fs.appendFileSync('log.md', `- ${new Date().toISOString().slice(0, 10)} | ${slug} | ${spec.title ?? ''} | style:template-${spec.palette ?? 'gold'} | ${video}\n`);
console.log(JSON.stringify({video: path.join(ROOT, video), preview: path.join(ROOT, preview), seconds: +durationSec.toFixed(1), took: `${((Date.now() - t0) / 1000).toFixed(0)}s`, warnings}, null, 1));
