import type { VideoResult } from '@/lib/types';

export default function VideoCard({ video }: { video: VideoResult }) {
  return (
    <div className="mt-3 w-full max-w-[220px]">
      <div className="aspect-[9/16] overflow-hidden rounded-xl border border-line bg-black">
        <video
          src={video.url}
          controls
          loop
          playsInline
          className="h-full w-full object-cover"
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px] uppercase tracking-wide text-bone/50">
        <span className="rounded-full border border-line px-2 py-0.5">{video.durationSeconds}s</span>
        <span className="rounded-full border border-line px-2 py-0.5">bg: {video.bgQuery}</span>
        <span className="rounded-full border border-line px-2 py-0.5">gif: {video.gifQuery}</span>
        <span className="rounded-full border border-line px-2 py-0.5">audio: {video.audioVibe}</span>
      </div>
    </div>
  );
}
