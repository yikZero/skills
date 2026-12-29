#!/usr/bin/env node
// Turns videos into a few representative screenshots, for a model that reads images but not video.
// Usage: node frames.ts <video file | saved MCP download result with base64 attachments>... [--out <dir>]
// Writes one folder per video with frame-*.jpg (up to 5 frames) or page-*.jpg (contact sheets), and prints their times.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { MAX_VIDEO_BYTES, videoImages } from "./video.ts";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
if (outIndex >= 0 && !args[outIndex + 1]) {
  console.error("--out needs a folder");
  process.exit(64);
}
const out = resolve(outIndex >= 0 ? args[outIndex + 1]! : join(process.env.TMPDIR ?? tmpdir(), `video-frames-${Date.now()}`));
const inputs = outIndex < 0 ? args : args.filter((_, i) => i !== outIndex && i !== outIndex + 1);
if (!inputs.length) {
  console.error("Usage: node frames.ts <video or saved MCP download result>... [--out <dir>]");
  process.exit(64);
}
const VIDEO_EXT = new Set([".mov", ".mp4", ".m4v", ".webm", ".mkv", ".avi"]);
const VIDEO_MIME = /^video\//;
let sources = 0;

/** Writes out the video attachments found in a saved MCP download result (JSON text, possibly with a prefix). */
function videosFromMcpDump(file: string, dir: string): { path: string; name: string }[] {
  const text = readFileSync(file, "utf8");
  const found: { path: string; name: string }[] = [];
  const re = /"filename":\s*"([^"]+)"[\s\S]*?"mime_type":\s*"([^"]+)"[\s\S]*?"content":\s*"([A-Za-z0-9+/=]+)"/g;
  for (const m of text.matchAll(re)) {
    const [, name, mime, b64] = m;
    if (!VIDEO_MIME.test(mime!) && !VIDEO_EXT.has(extname(name!).toLowerCase())) continue;
    const path = join(dir, `source-${++sources}${extname(name!) || ".mov"}`);
    writeFileSync(path, Buffer.from(b64!, "base64"));
    found.push({ path, name: name! });
  }
  return found;
}

mkdirSync(out, { recursive: true });
let failed = 0;
let count = 0;
for (const input of inputs) {
  const file = resolve(input);
  if (!existsSync(file)) { console.error(`Not found: ${file}`); failed++; continue; }
  const videos = VIDEO_EXT.has(extname(file).toLowerCase()) ? [{ path: file, name: basename(file) }] : videosFromMcpDump(file, out);
  if (!videos.length) { console.error(`No video in ${file}`); failed++; continue; }
  for (const video of videos) {
    if (statSync(video.path).size > MAX_VIDEO_BYTES) { console.error(`${video.name} is over ${MAX_VIDEO_BYTES / 1024 / 1024} MB, skipped`); failed++; continue; }
    const dir = join(out, `video-${++count}`);
    try {
      const { images, text } = await videoImages(video.path, dir, video.name);
      console.log(text);
      for (const image of images) console.log(image);
    } catch (error) {
      console.error(`${video.name}: ${(error as Error).message}`);
      failed++;
    }
  }
}
process.exit(failed ? 1 : 0);
