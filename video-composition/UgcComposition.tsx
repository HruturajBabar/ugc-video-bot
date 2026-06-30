import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Gif } from '@remotion/gif';

export type UgcProps = {
  backgroundUrl: string;
  backgroundType: 'video' | 'image';
  captionText: string;
  gifUrl: string;
  audioFile: string;
  durationSeconds: number;
};

export const UgcComposition: React.FC<UgcProps> = ({
  backgroundUrl,
  backgroundType,
  captionText,
  gifUrl,
  audioFile,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const captionScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.6 },
  });
  const captionOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const gifDelay = Math.round(fps * 0.5);
  const gifFrame = Math.max(0, frame - gifDelay);
  const gifScale = spring({
    frame: gifFrame,
    fps,
    config: { damping: 10, stiffness: 200 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* Layer 1 — background */}
      <AbsoluteFill>
        {backgroundType === 'video' ? (
          <OffthreadVideo
            src={backgroundUrl}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            muted
          />
        ) : (
          <Img
            src={backgroundUrl}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
      </AbsoluteFill>

      {/* subtle scrim so white caption text stays legible on any background */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.05) 28%, rgba(0,0,0,0.05) 60%, rgba(0,0,0,0.5) 100%)',
        }}
      />

      {/* Layer 2 — trendy text overlay */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          paddingTop: 95,
          paddingLeft: 44,
          paddingRight: 44,
        }}
      >
        <div
          style={{
            transform: `scale(${captionScale})`,
            opacity: captionOpacity,
            fontFamily: 'Arial Black, Helvetica, sans-serif',
            fontWeight: 900,
            fontSize: 44,
            lineHeight: 1.15,
            textAlign: 'center',
            color: 'white',
            WebkitTextStroke: '1.5px black',
            textShadow:
              '0 3px 0 rgba(0,0,0,0.9), 0 6px 16px rgba(0,0,0,0.55)',
          }}
        >
          {captionText}
        </div>
      </AbsoluteFill>

      {/* Layer 4 — GIF, the most important part: large, lower-center, sticker-style */}
      <AbsoluteFill
        style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 150 }}
      >
        <div
          style={{
            width: '78%',
            transform: `scale(${gifScale}) rotate(-3deg)`,
            borderRadius: 16,
            overflow: 'hidden',
            border: '4px solid white',
            boxShadow: '0 8px 28px rgba(0,0,0,0.6)',
          }}
        >
          <Gif src={gifUrl} style={{ width: '100%', display: 'block' }} loopBehavior="loop" />
        </div>
      </AbsoluteFill>

      {/* Layer 3 — trending audio */}
      <Audio src={audioFile} />
    </AbsoluteFill>
  );
};
