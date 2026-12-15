# LoopMerge — Online Video Combiner & Looper

A 100% browser-based web app to upload multiple videos, reorder them (`#1`, `#2`, `#3`, ...), preview them in a continuous loop, and combine & download them as **1 single video**.

## Features
- **Upload Multiple Videos**: Drag & drop or browse (MP4, WebM, MOV, M4V).
- **Easy Reordering**: Drag-and-drop cards or use `↑` / `↓` buttons to move clips up or down (`#1`, `#2`, `#3`, etc.).
- **Loop & Sequence Preview**: Play all clips in order with a continuous loop toggle.
- **Combine & Download as 1 Video**:
  - **Repeat / Loop Count**: Combine once (`1×`) or loop the full sequence `2×`–`5×`.
  - **Output Size**: Auto (match Clip #1), `1080×1920` (9:16 Vertical), `1920×1080` (16:9 Landscape), `1080×1080` (1:1 Square).
  - **Dual Engine**: Uses **FFmpeg.wasm** (MP4 export) with automatic fallback to **Browser Native Canvas + MediaRecorder** so it works even offline.
- **Persistent Browser Storage**: Uploaded clips and their order are saved in IndexedDB so they stay ready when you reopen the link.

## Hosting Live on GitHub Pages
1. Push this repository to GitHub (`git push origin main`).
2. In your GitHub repo, go to **Settings → Pages → Build and deployment** and select **GitHub Actions** (or **Deploy from a branch** → `main` / `/`).
3. Your live app link will be:
   `https://<your-username>.github.io/<repo-name>/video-combiner/`
