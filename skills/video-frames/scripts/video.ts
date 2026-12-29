// Frames of a video for a model that reads images, such as a screen recording of a bug. Needs ffmpeg and ffprobe.
// Dense low-resolution candidates, then a conservative visual choice: one frame per distinct screen, recurring screens
// once, the most different ones when there are too many. Not scene semantics, motion or audio.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);

/** Larger videos are not read (a phone recording of a minute or two is far below). */
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

const CANDIDATE_FPS = 8;
const MAX_CANDIDATES = 96;
const CANDIDATE_PIXELS = 192;
/** Up to this many frames are shown one by one; more are tiled, with their times listed, to keep the images few. */
const SINGLE_FRAMES = 5;

/** How many distinct frames a video of this length gets. */
export function frameLimit(duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  if (duration <= 15) return 8;
  if (duration <= 60) return 12;
  return 16;
}

/** "1:05", "0:03.5". */
export function mediaTime(seconds: number): string {
  const fraction = seconds % 1 ? `.${Math.floor((seconds % 1) * 10)}` : "";
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}${fraction}`;
}

async function run(name: "ffmpeg" | "ffprobe", args: string[], timeoutMs: number, signal: AbortSignal | undefined, maxBuffer = 1024 * 1024): Promise<{ stdout: Buffer; stderr: string }> {
  try {
    const { stdout, stderr } = await exec(name, args, { timeout: timeoutMs, maxBuffer, encoding: "buffer", ...(signal ? { signal } : {}) });
    return { stdout, stderr: stderr.toString("utf8") };
  } catch (error) {
    if (signal?.aborted) throw new Error("reading the video took too long");
    throw new Error((error as NodeJS.ErrnoException).code === "ENOENT" ? "ffmpeg is not installed" : "the video could not be read");
  }
}

export interface VideoFrames {
  readonly duration: number;
  readonly width: number;
  readonly height: number;
  readonly frames: readonly { readonly path: string; readonly at: number }[];
}

/** Picks the frames of `video` and writes them as JPEGs (long side 1600) into `dir`. Every pass reads the first video stream. */
export async function extractVideoFrames(video: string, dir: string, signal?: AbortSignal): Promise<VideoFrames> {
  const probe = JSON.parse(
    (await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "format=duration:stream=duration,width,height", "-of", "json", video], 15_000, signal)).stdout.toString("utf8"),
  ) as { streams?: { duration?: string; width?: number; height?: number }[]; format?: { duration?: string } };
  const duration = Number(probe.streams?.[0]?.duration ?? probe.format?.duration);
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("the video could not be read");
  const interval = 1 / Math.min(CANDIDATE_FPS, MAX_CANDIDATES / duration);
  const size = CANDIDATE_PIXELS;
  // Candidates as raw RGB on stdout, their times from showinfo on stderr.
  const { stdout, stderr } = await run(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-loglevel", "info", "-nostdin", "-i", video, "-map", "0:v:0", "-an",
      "-vf", `select='isnan(prev_selected_t)+gte(t-prev_selected_t,${interval})',scale=${size}:${size}:force_original_aspect_ratio=decrease,pad=${size}:${size}:(ow-iw)/2:(oh-ih)/2:black,showinfo`,
      "-fps_mode", "vfr", "-frames:v", String(MAX_CANDIDATES), "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"],
    120_000,
    signal,
    MAX_CANDIDATES * size * size * 3 + 1024,
  );
  const frameBytes = size * size * 3;
  const times = [...stderr.matchAll(/n:\s*\d+\s+pts:\s*\S+\s+pts_time:(\S+)/g)].map((match) => Math.floor(Number(match[1]) * 1e6 + 1e-9) / 1e6);
  const count = Math.min(Math.floor(stdout.length / frameBytes), times.length);
  if (count === 0) throw new Error("the video could not be read");
  const candidates = Array.from({ length: count }, (_, index) => ({ at: times[index]!, rgb: stdout.subarray(index * frameBytes, (index + 1) * frameBytes), width: size, height: size }));
  const picked = selectFrameTimes(candidates, frameLimit(duration));
  mkdirSync(dir, { recursive: true });
  const frames: { path: string; at: number }[] = [];
  for (const [index, at] of picked.entries()) {
    const path = join(dir, `frame-${String(index + 1).padStart(2, "0")}.jpg`);
    await run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-accurate_seek", "-ss", (at > 0 ? Math.max(0, at - 1e-6) : 0).toFixed(6), "-i", video,
      "-map", "0:v:0", "-frames:v", "1", "-vf", "scale=1600:1600:force_original_aspect_ratio=decrease", "-pix_fmt", "yuvj420p", "-q:v", "3", path], 20_000, signal);
    if (existsSync(path)) frames.push({ path, at });
  }
  if (frames.length === 0) throw new Error("the video could not be read");
  return { duration, width: probe.streams?.[0]?.width ?? 0, height: probe.streams?.[0]?.height ?? 0, frames };
}

/**
 * The images to show for a video, with a line saying what each holds: its frames one by one, or tiled (row by row,
 * three side by side for a portrait recording, two by two otherwise) when there are more than a few.
 */
export async function videoImages(video: string, dir: string, name: string, signal?: AbortSignal): Promise<{ images: string[]; text: string }> {
  const { duration, width, height, frames } = await extractVideoFrames(video, dir, signal);
  const head = `Video ${name} (${mediaTime(duration)}): ${frames.length} frames`;
  if (frames.length <= SINGLE_FRAMES) {
    return { images: frames.map((frame) => frame.path), text: `${head}, one image each, at ${frames.map((frame) => mediaTime(frame.at)).join(", ")}.` };
  }
  const portrait = height > width;
  const [columns, rows, cellW, cellH] = portrait ? [3, 1, 640, 1386] : [2, 2, 960, 720];
  const perPage = columns * rows;
  await run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-framerate", "1", "-start_number", "1", "-i", join(dir, "frame-%02d.jpg"),
    "-vf", `scale=${cellW}:${cellH}:force_original_aspect_ratio=decrease,pad=${cellW}:${cellH}:(ow-iw)/2:(oh-ih)/2:color=0x17191c,tile=${columns}x${rows}:padding=8:color=0x17191c`,
    "-fps_mode", "passthrough", "-q:v", "3", join(dir, "page-%d.jpg")], 60_000, signal);
  const pages = readdirSync(dir).filter((file) => /^page-\d+\.jpg$/.test(file)).sort((a, b) => Number(/\d+/.exec(a)![0]) - Number(/\d+/.exec(b)![0])).map((file) => join(dir, file));
  for (const frame of frames) rmSync(frame.path, { force: true });
  const layout = portrait ? "left to right" : "row by row";
  const lines = pages.map((_, page) => `image ${page + 1}: ${frames.slice(page * perPage, (page + 1) * perPage).map((frame) => mediaTime(frame.at)).join(", ")}`);
  return { images: pages, text: `${head} in ${pages.length} images, ${perPage} per image ${layout} (${lines.join("; ")}).` };
}

// ---- frame choice ----

const GRID = 24;
/** Consecutive split: a local change (a modal, a line of text) stays distinct. */
const LOCAL_L1 = 48;
const GLOBAL_L1 = 22;
/** At most this many changed cells count as isolated chrome (a clock, a recording dot) rather than a new view. */
const ISOLATED_CELLS = Math.floor(GRID * GRID * 0.01);

interface Candidate {
  readonly at: number;
  readonly rgb: Uint8Array;
  readonly width: number;
  readonly height: number;
}

/** The times of the frames to keep, at most `limit`, in order. */
export function selectFrameTimes(candidates: readonly Candidate[], limit: number): number[] {
  if (limit <= 0 || candidates.length === 0) return [];
  const ordered = [...candidates].sort((a, b) => a.at - b.at);
  const features = ordered.map((candidate) => gridMeans(candidate.rgb, candidate.width, candidate.height));
  const clusters: { indices: number[]; rep: number }[] = [];
  let run = [0];
  for (let i = 1; i < ordered.length; i++) {
    if (similar(features[i]!, features[run[0]!]!)) run.push(i);
    else {
      clusters.push({ indices: run, rep: representative(run, features) });
      run = [i];
    }
  }
  clusters.push({ indices: run, rep: representative(run, features) });
  // A screen that comes back later is one screen: the longest showing of it represents it.
  const groups: { indices: number[]; rep: number }[][] = [];
  for (const cluster of [...clusters].sort((a, b) => b.indices.length - a.indices.length || a.rep - b.rep)) {
    const found = groups.find((group) => similar(features[cluster.rep]!, features[group[0]!.rep]!));
    if (found) found.push(cluster);
    else groups.push([cluster]);
  }
  const reps = groups.map((group) => ({ index: group[0]!.rep, length: group[0]!.indices.length, feature: features[group[0]!.rep]! }));
  return capGroups(reps, limit)
    .map((item) => ordered[item.index]!.at)
    .sort((a, b) => a - b);
}

function capGroups(reps: readonly { index: number; length: number; feature: Float32Array }[], limit: number) {
  const picked = reps.map((rep, position) => ({ ...rep, position, detail: spatialDetail(rep.feature) }));
  if (picked.length <= limit) return picked;
  const distances = reps.map(() => new Float64Array(reps.length));
  for (let i = 0; i < reps.length; i++) {
    for (let j = i + 1; j < reps.length; j++) {
      // Neighbouring animation frames should not crowd out a later short-lived screen.
      const distance = novelty(reps[i]!.feature, reps[j]!.feature) + Math.abs(reps[i]!.index - reps[j]!.index) * 15;
      distances[i]![j] = distance;
      distances[j]![i] = distance;
    }
  }
  while (picked.length > limit) {
    picked.sort((a, b) => a.index - b.index);
    let drop = -1;
    let best = Infinity;
    for (let i = 0; i < picked.length; i++) {
      // The first and last screens stay.
      if (picked.length > 2 && (i === 0 || i === picked.length - 1)) continue;
      let nearest = Infinity;
      for (let j = 0; j < picked.length; j++) if (i !== j) nearest = Math.min(nearest, distances[picked[i]!.position]![picked[j]!.position]!);
      // Of the closest pair, keep readable content over an empty loading view.
      const ratio = drop >= 0 ? (picked[i]!.detail + 1) / (picked[drop]!.detail + 1) : 1;
      const sameDetail = ratio >= 0.95 && ratio <= 1.05;
      const shorter = drop >= 0 && picked[i]!.length < picked[drop]!.length;
      const later = drop >= 0 && picked[i]!.length === picked[drop]!.length && picked[i]!.index > picked[drop]!.index;
      if (nearest < best || (nearest === best && (ratio < 0.95 || (sameDetail && (shorter || later))))) {
        best = nearest;
        drop = i;
      }
    }
    picked.splice(drop < 0 ? picked.length - 1 : drop, 1);
  }
  return picked;
}

function gridMeans(rgb: Uint8Array, width: number, height: number): Float32Array {
  const means = new Float32Array(GRID * GRID * 3);
  const counts = new Float32Array(GRID * GRID);
  const pixels = Math.max(0, Math.min(width * height, Math.floor(rgb.length / 3)));
  const w = Math.max(1, width);
  for (let p = 0; p < pixels; p++) {
    const x = p % w;
    const y = Math.floor(p / w);
    if (y >= height) break;
    const cell = Math.min(GRID - 1, Math.floor((y * GRID) / Math.max(1, height))) * GRID + Math.min(GRID - 1, Math.floor((x * GRID) / Math.max(1, width)));
    for (let channel = 0; channel < 3; channel++) means[cell * 3 + channel] = means[cell * 3 + channel]! + rgb[p * 3 + channel]!;
    counts[cell] = counts[cell]! + 1;
  }
  for (let cell = 0; cell < GRID * GRID; cell++) {
    const n = counts[cell] || 1;
    for (let channel = 0; channel < 3; channel++) means[cell * 3 + channel] = means[cell * 3 + channel]! / n;
  }
  return means;
}

const cellL1 = (a: Float32Array, b: Float32Array, cell: number) => Math.abs(a[cell * 3]! - b[cell * 3]!) + Math.abs(a[cell * 3 + 1]! - b[cell * 3 + 1]!) + Math.abs(a[cell * 3 + 2]! - b[cell * 3 + 2]!);

function similar(a: Float32Array, b: Float32Array): boolean {
  let max = 0;
  let sum = 0;
  let changed = 0;
  for (let cell = 0; cell < GRID * GRID; cell++) {
    const d = cellL1(a, b, cell);
    max = Math.max(max, d);
    sum += d;
    if (d >= LOCAL_L1) changed++;
  }
  const mean = sum / (GRID * GRID);
  if (changed <= ISOLATED_CELLS && mean < GLOBAL_L1) return true;
  return max < LOCAL_L1 && mean < GLOBAL_L1;
}

function meanL1(a: Float32Array, b: Float32Array): number {
  let sum = 0;
  for (let cell = 0; cell < GRID * GRID; cell++) sum += cellL1(a, b, cell);
  return sum / (GRID * GRID);
}

function novelty(a: Float32Array, b: Float32Array): number {
  let max = 0;
  for (let cell = 0; cell < GRID * GRID; cell++) max = Math.max(max, cellL1(a, b, cell));
  return Math.max(meanL1(a, b), max * 0.35);
}

function spatialDetail(feature: Float32Array): number {
  let detail = 0;
  for (let cell = 0; cell < GRID * GRID; cell++) {
    for (let channel = 0; channel < 3; channel++) {
      const value = feature[cell * 3 + channel]!;
      if (cell % GRID) detail += Math.abs(value - feature[(cell - 1) * 3 + channel]!);
      if (cell >= GRID) detail += Math.abs(value - feature[(cell - GRID) * 3 + channel]!);
    }
  }
  return detail;
}

function representative(indices: readonly number[], features: readonly Float32Array[]): number {
  const pick = indices.length >= 3 ? indices.slice(1, -1) : indices;
  const mean = new Float32Array(features[pick[0]!]!.length);
  for (const index of pick) for (let k = 0; k < mean.length; k++) mean[k]! += features[index]![k]!;
  for (let k = 0; k < mean.length; k++) mean[k]! /= pick.length;
  let best = pick[Math.floor((pick.length - 1) / 2)]!;
  let bestDistance = meanL1(features[best]!, mean);
  for (const index of pick) {
    const distance = meanL1(features[index]!, mean);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  }
  return best;
}
