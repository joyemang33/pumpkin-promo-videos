# Pumpkin promo videos

Two animated videos for the launch of [Pumpkin](https://github.com/FrontierCS/Pumpkin), each drawn as SVG in a
browser, frame by frame, with a score synthesized from the picture's own cue sheet.

| Video | Page | Length | State (2026-11-30) |
|---|---|---|---|
| Launch: what Pumpkin does and how it is used, in seven points | `video1.js` | 50 s | v5, in review |
| Multi-agent: seven agents do one piece of research | `video2.js` | 50 s | draft; its skills, posts, scores and counts are placeholders |

## How a video is made

1. `build.py` inlines `head.html` (the faces and the type sizes) into `video1.html` and `video2.html`.
2. `render.py <video> <from> <to> <out.webm> [fps]` opens the page in Chromium (Playwright), calls `render(t)` for
   each frame, pipes the screenshots to ffmpeg, and writes the page's cues beside the clip (`<out>.cues.json`).
3. `tools/score.py <cues.json> <seconds> <out.wav>` synthesizes the score with numpy: a 120 BPM beat, and a sound
   on each cue. It uses no samples, so the music is original.
4. `tools/make.sh <video> <seconds> <name> [fps]` runs all of it and muxes an H.264 + AAC MP4 for X.
5. `still.py <video> <t> ...` writes single frames to `frames/`, and `tools/sheet.py` tiles them, to check a scene
   without a render.

`make.sh` runs every step on this machine by default (Python with Playwright for the picture, numpy for the
score, ffmpeg with libx264). `tools/local.env`, which git ignores, can send the picture and the encoding to other
hosts over ssh and pick an NVENC encoder.

## The files

- `lib.js`: the drawing kit. The oblique projection of the line-art 3D register, boxes, labels, easing, the beat
  grid (`BPM`, `beats`), the cue sheet (`cue`).
- `stage.js`: one world and one camera. Each scene is a station on one long floor; the camera whips from one to
  the next in a beat and lands on a bar's first beat; `hit` marks what lands on a beat, for the camera's punch
  and for the score. Also the opening (the Pumpkin and FrontierCS lockups) and the closing.
- `video1.js`, `video2.js`: the stations of each video, their timeline and their cues.
- `wordmark.js`, `frontiercs.js`: the two lockups, their names as outlines of Instrument Sans Medium
  (`tools/name_path.py` makes an outline from the font).
- `fonts/`: Instrument Sans and JetBrains Mono, each under the SIL Open Font License.

## The look

Line art on white: ink outlines, a blue hatch for what is trained or measured, orange for Pumpkin's own parts.
Names on boxes are large (50 px on a 300 px box). Nothing that holds text is slanted but a box's own face. The
Pumpkin lockup is on every frame. Every event is on a beat, joins are fast (a 0.5 s pan, about 4 s a scene), and
each landing has a sound.

## License

The code is under the MIT License (`LICENSE`). The fonts in `fonts/` are under the SIL Open Font License, each with
its own notice. The Pumpkin and FrontierCS names and logos belong to their projects.
