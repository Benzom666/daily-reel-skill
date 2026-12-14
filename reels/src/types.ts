export type Word = {text: string; startMs: number; endMs: number};
export type Palette = 'gold' | 'cyan' | 'magenta' | 'lime' | 'orange';
// Resolved scenes: every cue word has been turned into a frame number (f) by scripts/make.mjs.
export type Hook = {type: 'hook'; f: number; kicker?: string; big: string; bigF: number; sub?: string; subF: number};
export type ListItem = {label?: string; note?: string; value: string; right?: string; f: number};
export type List = {type: 'list'; f: number; title?: string; items: ListItem[]; total?: {label: string; value: string; f: number}; captions?: boolean};
export type Line = {text: string; size?: 'm' | 'l'; f: number};
export type Statement = {type: 'statement'; f: number; pill?: string; big?: string; lines?: Line[]; captions?: boolean};
export type Cta = {type: 'cta'; f: number; big: string; sub?: string; subF: number};
export type Scene = Hook | List | Statement | Cta;
export type Data = {
  title: string; palette: Palette; bpm: number; durationInFrames: number; voEndF: number;
  hasModel: boolean; modelRotate: [number, number, number]; scenes: Scene[]; words: Word[];
};
