import { Composition } from 'remotion';
import { UgcComposition, type UgcProps } from './UgcComposition';

const FPS = 30;

const defaultProps: UgcProps = {
  backgroundUrl:
    'https://images.pexels.com/photos/3756766/pexels-photo-3756766.jpeg',
  backgroundType: 'image',
  captionText: 'me when the demo actually works',
  gifUrl: 'https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif',
  audioFile: '/audio/comedic-1.mp3',
  durationSeconds: 7,
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="UgcClip"
      component={UgcComposition}
      durationInFrames={defaultProps.durationSeconds * FPS}
      fps={FPS}
      width={720}
      height={1280}
      defaultProps={defaultProps}
      calculateMetadata={async ({ props }) => ({
        durationInFrames: Math.round(props.durationSeconds * FPS),
      })}
    />
  );
};
