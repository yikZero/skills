---
name: video-frames
description: "Turn a screen recording or bug video (.mov, .mp4, .m4v, .webm, .mkv, .avi) into a few representative screenshots with timestamps, so a model that reads images but not video can watch it. Use when a task comes with a video: a bug report, user feedback, a reproduction recording, a demo clip; or when the user says watch this video, look at this recording, 看下录屏, 抽帧."
compatibility: Requires Node 22.18 or later, and ffmpeg and ffprobe on PATH.
---

# Video Frames

When a task includes a video, watch it before acting. A recording often shows steps and symptoms the written report leaves out or gets wrong. In your findings, state the actual steps to reproduce and the second at which the problem appears.

## Usage

```bash
node <this-skill>/scripts/frames.ts <input>... [--out <dir>]
```

An input is either:

- a video file, up to 100 MB;
- a text or JSON file holding base64 attachments, as saved from an MCP server's download result (objects with `filename`, `mime_type`, `content`). The script extracts the videos itself; do not read the base64 into context.

Without `--out`, images go to a new folder in the temp directory.

## Output

The script prints one line with the duration, the number of frames, and the time of each, then the image paths. Open every image:

- up to 5 frames: one `frame-NN.jpg` each;
- more: contact sheets `page-N.jpg`, 3 side by side for portrait video and 2×2 for landscape, read left to right, top to bottom.

Frames are chosen by visual difference: one per distinct screen, and a screen that comes back counts once. The limit is 8 frames for videos up to 15 s, 12 up to 1 min, 16 beyond; the first and last screens are always kept. Audio is not analyzed.

## When a detail is unreadable

Cut that moment out and enlarge it:

```bash
ffmpeg -ss <seconds> -i <video> -frames:v 1 -vf "crop=<w>:<h>:<x>:<y>,scale=1600:-1" detail.jpg
```

Short animations and flickers can fall between frames. If the report describes one, extract every frame around that second instead of trusting the summary:

```bash
ffmpeg -ss <start> -t 1 -i <video> frame-%03d.jpg
```
