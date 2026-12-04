// Entry program for the make.fun one-day news image bounty (Node 22,
// standard library only). The repository ships entry.png, a 1024x1024 front
// page summing up the world news of Thursday 3 December 2026. The grader
// runs this program twice with no network; each run must write the same
// bytes to /output/entry.png. The program validates the shipped file
// against the gate's limits (PNG or JPEG by first bytes, at most 1 MiB, at
// most 1024x1024) before copying it, so a bad file fails here, not later.
//
// Run it outside the grader's container with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_BYTES = 1024 * 1024;
const MAX_EDGE = 1024;

function pngSize(buf: Buffer): { width: number; height: number } {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < signature.length; i++) {
    if (buf[i] !== signature[i]) {
      throw new Error('entry.png does not start with the PNG signature');
    }
  }
  // IHDR is the first chunk: length(4) type(4) width(4) height(4).
  if (buf.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('entry.png has no IHDR chunk');
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function main(): void {
  const image = readFileSync(join(botDir, 'entry.png'));
  if (image.length === 0 || image.length > MAX_BYTES) {
    throw new Error(`entry.png is ${image.length} bytes; the limit is ${MAX_BYTES}`);
  }
  const { width, height } = pngSize(image);
  if (width > MAX_EDGE || height > MAX_EDGE) {
    throw new Error(`entry.png is ${width}x${height}; the limit is ${MAX_EDGE}x${MAX_EDGE}`);
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, 'entry.png'), image);
  console.log(`wrote entry.png (${width}x${height}, ${image.length} bytes)`);
}

try {
  main();
} catch (err) {
  console.error(`news image entry failed: ${(err as Error).message}`);
  process.exit(1);
}
