import {Composition} from 'remotion';
import raw from './generated/data.json';
import {Reel} from './Reel';
import type {Data} from './types';
export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={(raw as unknown as Data).durationInFrames} fps={60} width={1080} height={1920} />
);
