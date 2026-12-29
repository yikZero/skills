# Video Frames

Turn a screen recording into a few timestamped screenshots, so an agent that reads images but not video can watch it. Frames are picked by visual difference: each distinct screen once, with repeats dropped.

Needs Node 22.18 or later, plus `ffmpeg` and `ffprobe`. No npm dependencies.

## Install

```bash
npx yskill --skill video-frames
```

## Entry

- [SKILL.md](./SKILL.md)
