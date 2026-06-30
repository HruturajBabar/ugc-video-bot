import path from 'path';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { v4 as uuid } from 'uuid';
import type { UgcProps } from '@/video-composition/UgcComposition';

let bundleLocation: string | null = null;

async function getBundle(): Promise<string> {
  if (bundleLocation) return bundleLocation;
  bundleLocation = await bundle({
    entryPoint: path.join(process.cwd(), 'video-composition', 'index.ts'),
  });
  return bundleLocation;
}

/**
 * Renders the composition to an mp4 under public/output and returns the
 * public URL path the chat UI can play directly. Bundle is cached across
 * requests within the same server process — only the composition select
 * + render happens per call.
 */
export async function renderUgcVideo(props: UgcProps): Promise<string> {
  const serveUrl = await getBundle();

  const composition = await selectComposition({
    serveUrl,
    id: 'UgcClip',
    inputProps: props,
  });

  const fileName = `${uuid()}.mp4`;
  const outputLocation = path.join(process.cwd(), 'public', 'output', fileName);

  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    outputLocation,
    inputProps: props,
    // Free-tier hosts (Render's free web service, etc.) run on ~512MB RAM.
    // Remotion's default concurrency spins up multiple headless-Chromium
    // frame renderers in parallel, which can blow past that. Forcing
    // concurrency to 1 trades render speed (slower, but this isn't
    // real-time) for a much lower peak memory footprint — the difference
    // between fitting on a free instance and OOMing on one.
    concurrency: 1,
    jpegQuality: 80,
  });

  return `/output/${fileName}`;
}
