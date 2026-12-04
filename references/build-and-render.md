# Build and render

`S` = this skill's folder, `P` = project folder `/mnt/user-data/outputs/<name>-2d` or `<name>-3d` (both: two folders).

## 1. Project and timing
```bash
python3 $S/scripts/new_project.py --mode 3d --out $P
cp /mnt/user-data/uploads/<audio> $P/narasi.mp3
cp script_plain.txt $P/script_plain.txt
python3 $S/scripts/audio_timing.py $P/narasi.mp3 --script $P/script_plain.txt --inject $P/scene.js --out $P/timing.json
```
Then write `$P/scene.js` with `director-guide.md`.

Without `--beats` the video gets one neutral beat `{ mood: 'calm', i: .2 }`. When the story's emotion changes along the way,
write `beats.json` for the genre and pass `--beats beats.json`: `[{ "mood": "calm", "i": 0.2, "text": "narration of that beat" }]`
in story order. `mood`: calm, happy, alert, fear, shock, grim, humor, sad, and the other moods in `characters.md`. `i`: 0 to 1
(drives shake and effects). Comedy: calm, humor, laugh, surprise at low `i`. Drama: calm, sad, grim. What-if or disaster: calm,
alert, fear, shock with rising `i`.

## 2. Test
```bash
python3 $S/scripts/render_video.py $P/index.html /tmp/test --at 2,12,95,300
```
`--at` saves one PNG per second listed (`/tmp/test/at_12s.png`, ...) without rendering the video. Pick moments across the whole
video, open them and check: people distinct, nobody cut off, right sky, actions on the right words. `PAGE ERROR` means scene.js
threw an error. Add `--width 720 --height 1280` for 9:16.

## 3. Time estimate
Seconds per frame from a short render at full size (`--duration 3`), times video seconds × fps. Tell the user in one line. Over 3 minutes use
`--fps 24`; 10 to 20 minute videos take hours.

## 4. Full render
1280x720 by default; 9:16 is `--width 720 --height 1280`. Run in the background (calls stop at 300 s):
```bash
cd $P && nohup python3 $S/scripts/render_video.py $P/index.html $P/<name>.mp4 --audio $P/narasi.mp3 --fps 24 > render.log 2>&1 &
sleep 240; tail -2 render.log
```
Repeat `sleep 240; tail -2 render.log` until "done:". No parallel renders.

The render runs in parts of about 60 seconds (counted in frames) inside `<name>.mp4.parts/`. A finished part is kept; if the
render stops, run the same command again: finished parts are skipped and an unfinished part starts over. If a project file
(`index.html` or a script it loads), the size or the fps changes, all parts are thrown away and the render starts fresh. The
parts are joined with ffmpeg, the audio is added once at the end, and the parts folder is removed.

## 5. JS and delivery
```bash
python3 $S/scripts/bundle.py $P $P/<name>.js
```
Self-contained; works with `<script src="<name>.js"></script>` (3D loads three.js from the CDN when missing). Copy the MP4 and
JS to `/mnt/user-data/outputs/` and deliver.

## Troubleshooting
- Timeout on `__READY__`: syntax error, run `node --check scene.js`.
- Black 3D frames: read `PAGE ERROR`.
- Audio longer than video, or "not found" from `audio_timing.py`: put `duration:` and `beats: [...]` back at the top of
  `window.SCENE` and rerun `--inject`.
- No audio: render silent with `--duration N`.
