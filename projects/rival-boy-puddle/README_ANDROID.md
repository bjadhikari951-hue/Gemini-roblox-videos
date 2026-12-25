# Render This Short on GitHub Actions (from Android)

1. In your GitHub repo (`roblox-videos`), create folder:
   `projects/rival-boy-puddle/`
2. Upload these 4 files into `projects/rival-boy-puddle/`:
   - `shots.js`
   - `words.json`
   - `config.json`
   - `voice.mp3`
3. Open **Actions → Render Roblox Video → Run workflow**:
   - `project`: `rival-boy-puddle`
   - `mode`: `short`
   - `fps`: `30`
   - `shards`: `4`
   - Tip: tick `stills_only: true` once first to preview a contact sheet in ~1–2 minutes!
4. When done, open the finished run → **Artifacts** → download `roblox-output-rival-boy-puddle` (`rival-boy-puddle.mp4`).
