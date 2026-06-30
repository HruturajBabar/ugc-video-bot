export type AudioVibe = 'hype' | 'chill' | 'comedic' | 'dramatic' | 'wholesome';

type Track = {
  vibe: AudioVibe;
  /** Relative to /public — drop the actual mp3 here. See public/audio/README.md */
  file: string;
};

// NOTE: file paths are placeholders. There is no licensable API for actual
// TikTok/Reels "trending sounds" — using one without a license is a real legal
// risk, not just a TODO. The honest workaround is a small curated, tagged
// library of royalty-free tracks the LLM picks from by mood. Swap these
// filenames for real downloads before deploying — see public/audio/README.md
// for source recommendations per vibe.
const TRACKS: Track[] = [
  { vibe: 'hype', file: '/audio/hype-1.mp3' },
  { vibe: 'comedic', file: '/audio/comedic-1.mp3' },
  { vibe: 'chill', file: '/audio/chill-1.mp3' },
  { vibe: 'dramatic', file: '/audio/dramatic-1.mp3' },
  { vibe: 'wholesome', file: '/audio/wholesome-1.mp3' },
];

export function pickAudio(vibe: AudioVibe): string {
  const match = TRACKS.find((t) => t.vibe === vibe);
  return (match ?? TRACKS[0]).file;
}
