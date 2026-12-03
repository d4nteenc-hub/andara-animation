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

`--beats beats.json` (recommended for long videos): `[{ "mood": "calm", "i": 0.2, "text": "narration of that beat" }]` in story
order. `mood`: calm, alert, fear, shock, grim, humor. `i`: 0 to 1. Without it: calm, alert, fear, shock.

## 2. Test
```bash
python3 $S/scripts/render_video.py $P/index.html /tmp/test.mp4 --audio $P/narasi.mp3 --duration 3 --fps 6 --width 640 --height 360
ffmpeg -y -ss 1.5 -i /tmp/test.mp4 -frames:v 1 /tmp/test.png
```
Look at several moments: people distinct, nobody cut off, right sky, actions on the right words. `PAGE ERROR` means scene.js
threw an error.

## 3. Time estimate
Seconds per frame from a short render at full size, times video seconds × fps. Tell the user in one line. Over 3 minutes use
`--fps 24`; 10 to 20 minute videos take hours.

## 4. Full render
1280x720 by default; 9:16 is `--width 720 --height 1280`. Run in the background (calls stop at 300 s):
```bash
cd $P && nohup python3 $S/scripts/render_video.py $P/index.html $P/<name>.mp4 --audio $P/narasi.mp3 --fps 24 > render.log 2>&1 &
sleep 240; tail -2 render.log
```
Repeat `sleep 240; tail -2 render.log` until "done:". No parallel renders.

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
