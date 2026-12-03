# Build and render (step 3, runs as soon as the audio arrives)

Paths: `S` = this skill's folder, `P` = project folder under `/mnt/user-data/outputs/<name>-2d` or `<name>-3d`.

## 1. Project and timing
```bash
python3 $S/scripts/new_project.py --mode 3d --out $P            # or --mode 2d (both: run twice with two folders)
cp /mnt/user-data/uploads/<audio> $P/narasi.mp3
python3 $S/scripts/audio_timing.py $P/narasi.mp3 --script $P/script_plain.txt --inject $P/scene.js --out $P/timing.json
```
`--beats beats.json` is optional (global mood plan, see the script of audio_timing.py). Read `timing.json`, then edit `$P/scene.js`
following `director-guide.md`.

## 2. Look before the long render
```bash
python3 $S/scripts/render_video.py $P/index.html /tmp/test.mp4 --audio $P/narasi.mp3 --duration 3 --fps 6 --width 640 --height 360
ffmpeg -y -ss 1.5 -i /tmp/test.mp4 -frames:v 1 /tmp/test.png      # then view it; check several moments, not only one
```
Fix what is wrong. `PAGE ERROR` in the output means scene.js threw an error: read it and fix it.

## 3. Full render (background, calls are limited to 300 s)
Default size 1280x720; vertical: `--width 720 --height 1280`. Use `--fps 24` for long videos.
```bash
cd $P && nohup python3 $S/scripts/render_video.py $P/index.html $P/<name>.mp4 --audio $P/narasi.mp3 > render.log 2>&1 &
sleep 240; tail -2 render.log        # repeat until it prints "done:"
```
Estimate the total time from the test (seconds per frame x total frames) and tell the user. One CPU, so no parallel workers.

## 4. The JS file and delivery
```bash
python3 $S/scripts/bundle.py $P $P/<name>.js          # one self-contained JS file
```
The JS runs from any page with `<script src="<name>.js"></script>` (it builds its own stage; 3D loads three.js from the CDN if missing).
Copy the final files to `/mnt/user-data/outputs/` and `present_files`: the MP4 first, the JS second. For both dimensions, name them
`<name>-2d.mp4`, `<name>-2d.js`, `<name>-3d.mp4`, `<name>-3d.js`.

## Troubleshooting
- Wait timeout on `__READY__`: scene.js has a syntax error; run `node --check scene.js`.
- Black frames in 3D: look at `PAGE ERROR` in the log.
- Audio longer than video: `duration` was not injected; rerun `audio_timing.py --inject`.
- No audio but the user wants a build: render silent with `--duration N`.
