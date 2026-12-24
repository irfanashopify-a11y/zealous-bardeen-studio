(() => {
  "use strict";

  // ── DOM Elements ──────────────────────────────────────────────────────────
  const videoInput = document.getElementById("videoInput");
  const dropzone = document.getElementById("dropzone");
  const clipListEl = document.getElementById("clipList");
  const emptyHint = document.getElementById("emptyHint");
  const clearAllBtn = document.getElementById("clearAllBtn");
  const clipCountText = document.getElementById("clipCountText");
  const totalDurationText = document.getElementById("totalDurationText");

  const previewPlayer = document.getElementById("previewPlayer");
  const playerOverlay = document.getElementById("playerOverlay");
  const nowPlayingBar = document.getElementById("nowPlayingBar");
  const nowPlayingBadge = document.getElementById("nowPlayingBadge");
  const nowPlayingName = document.getElementById("nowPlayingName");
  const loopPreviewToggle = document.getElementById("loopPreviewToggle");
  const playSequenceBtn = document.getElementById("playSequenceBtn");
  const unmutePreviewBtn = document.getElementById("unmutePreviewBtn");

  const loopCountSelect = document.getElementById("loopCountSelect");
  const resolutionSelect = document.getElementById("resolutionSelect");
  const fitModeSelect = document.getElementById("fitModeSelect");
  const engineSelect = document.getElementById("engineSelect");
  const finalDurationValue = document.getElementById("finalDurationValue");
  const sequenceSummaryValue = document.getElementById("sequenceSummaryValue");
  const combineBtn = document.getElementById("combineBtn");

  const progressCard = document.getElementById("progressCard");
  const progressStatus = document.getElementById("progressStatus");
  const progressPercent = document.getElementById("progressPercent");
  const progressFill = document.getElementById("progressFill");
  const progressNote = document.getElementById("progressNote");

  const resultCard = document.getElementById("resultCard");
  const resultFileName = document.getElementById("resultFileName");
  const resultMeta = document.getElementById("resultMeta");
  const manualDownloadLink = document.getElementById("manualDownloadLink");

  // Trim / Cut Modal Elements
  const trimModal = document.getElementById("trimModal");
  const trimClipTitle = document.getElementById("trimClipTitle");
  const trimCloseBtn = document.getElementById("trimCloseBtn");
  const trimVideo = document.getElementById("trimVideo");
  const trimPlayBtn = document.getElementById("trimPlayBtn");
  const trimBack1Btn = document.getElementById("trimBack1Btn");
  const trimBack01Btn = document.getElementById("trimBack01Btn");
  const trimSeekSlider = document.getElementById("trimSeekSlider");
  const trimFwd01Btn = document.getElementById("trimFwd01Btn");
  const trimFwd1Btn = document.getElementById("trimFwd1Btn");
  const trimTimeReadout = document.getElementById("trimTimeReadout");
  const trimKeptDurationText = document.getElementById("trimKeptDurationText");
  const trimTimelineBar = document.getElementById("trimTimelineBar");
  const trimStartInput = document.getElementById("trimStartInput");
  const setStartHereBtn = document.getElementById("setStartHereBtn");
  const trimEndInput = document.getElementById("trimEndInput");
  const setEndHereBtn = document.getElementById("setEndHereBtn");
  const applyKeepRangeBtn = document.getElementById("applyKeepRangeBtn");
  const applyCutMiddleBtn = document.getElementById("applyCutMiddleBtn");
  const previewCutResultBtn = document.getElementById("previewCutResultBtn");
  const trimSegmentsSummary = document.getElementById("trimSegmentsSummary");
  const trimResetBtn = document.getElementById("trimResetBtn");
  const trimCancelBtn = document.getElementById("trimCancelBtn");
  const trimSaveBtn = document.getElementById("trimSaveBtn");

  // ── State ─────────────────────────────────────────────────────────────────
  /** @type {Array<{id:string, name:string, type:string, size:number, duration:number, width:number, height:number, thumbDataUrl:string, blob:Blob, url:string, order:number, segments:Array<{start:number, end:number}>}>} */
  let clips = [];
  let currentPlayingIndex = -1;
  let currentSegmentIndex = 0;
  let isSequencePlaying = false;
  let isCombining = false;
  let dragSourceIndex = null;
  let lastResultUrl = null;

  // Trim Modal State
  let trimClipIndex = -1;
  let draftSegments = [];
  let isPreviewingCutResult = false;
  let previewCutSegIdx = 0;

  // ── IndexedDB Persistence ─────────────────────────────────────────────────
  const DB_NAME = "loopmerge_db";
  const DB_VERSION = 1;
  const STORE_NAME = "clips";

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveAllClipsToDB() {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      clips.forEach((clip, idx) => {
        store.put({
          id: clip.id,
          name: clip.name,
          type: clip.type,
          size: clip.size,
          duration: clip.duration,
          width: clip.width,
          height: clip.height,
          thumbDataUrl: clip.thumbDataUrl,
          blob: clip.blob,
          segments: getClipSegments(clip),
          order: idx,
        });
      });
      await new Promise((res, rej) => {
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      });
    } catch (err) {
      console.warn("IndexedDB save skipped:", err);
    }
  }

  async function loadClipsFromDB() {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const all = await new Promise((res, rej) => {
        const req = store.getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => rej(req.error);
      });
      all.sort((a, b) => a.order - b.order);
      clips = all.map((item) => ({
        ...item,
        segments: normalizeSegments(item.segments, item.duration),
        url: URL.createObjectURL(item.blob),
      }));
      renderAll();
      if (clips.length > 0) {
        loadClipIntoPlayer(0, false);
      }
    } catch (err) {
      console.warn("IndexedDB load skipped:", err);
    }
  }

  // ── Utilities ─────────────────────────────────────────────────────────────
  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const total = Math.round(sec);
    const mins = Math.floor(total / 60);
    const rem = total % 60;
    return `${mins}:${String(rem).padStart(2, "0")}`;
  }

  function formatPreciseTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00.0";
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1).padStart(4, "0");
    return `${mins}:${rem}`;
  }

  function normalizeSegments(segments, duration) {
    const dur = Math.max(0.1, Number(duration) || 0.1);
    if (!Array.isArray(segments) || segments.length === 0) {
      return [{ start: 0, end: dur }];
    }
    const clean = segments
      .map((s) => ({
        start: Math.max(0, Math.min(dur, Number(s.start) || 0)),
        end: Math.max(0, Math.min(dur, Number(s.end) || dur)),
      }))
      .filter((s) => s.end - s.start >= 0.1)
      .sort((a, b) => a.start - b.start);
    return clean.length > 0 ? clean : [{ start: 0, end: dur }];
  }

  function getClipSegments(clip) {
    return normalizeSegments(clip.segments, clip.duration);
  }

  function getSegmentsDuration(segments) {
    return segments.reduce((sum, s) => sum + Math.max(0, s.end - s.start), 0);
  }

  function getClipKeptDuration(clip) {
    return getSegmentsDuration(getClipSegments(clip));
  }

  function isClipTrimmed(clip) {
    const segs = getClipSegments(clip);
    return segs.length > 1 || segs[0].start > 0.05 || segs[0].end < clip.duration - 0.05;
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
      val /= 1024;
      i++;
    }
    return `${val.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }

  function uid() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function extractVideoMetadata(file) {
    return new Promise((resolve, reject) => {
      const tempUrl = URL.createObjectURL(file);
      const vid = document.createElement("video");
      vid.preload = "metadata";
      vid.muted = true;
      vid.playsInline = true;

      const cleanup = () => {
        URL.revokeObjectURL(tempUrl);
        vid.removeAttribute("src");
        vid.load();
      };

      vid.onloadeddata = () => {
        const seekTime = Math.min(0.5, (vid.duration || 1) * 0.25);
        vid.currentTime = seekTime;
      };

      vid.onseeked = () => {
        const w = vid.videoWidth || 1280;
        const h = vid.videoHeight || 720;
        const canvas = document.createElement("canvas");
        canvas.width = 172;
        canvas.height = 104;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#05070b";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const scale = Math.min(canvas.width / w, canvas.height / h);
        const dw = w * scale;
        const dh = h * scale;
        ctx.drawImage(
          vid,
          (canvas.width - dw) / 2,
          (canvas.height - dh) / 2,
          dw,
          dh
        );

        const thumbDataUrl = canvas.toDataURL("image/jpeg", 0.72);
        const result = {
          duration: Number.isFinite(vid.duration) ? vid.duration : 0,
          width: w,
          height: h,
          thumbDataUrl,
        };
        cleanup();
        resolve(result);
      };

      vid.onerror = () => {
        cleanup();
        reject(new Error(`Could not read video: ${file.name}`));
      };

      vid.src = tempUrl;
    });
  }

  // ── Upload & Clip Management ──────────────────────────────────────────────
  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("video/") || /\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(f.name)
    );
    if (files.length === 0) return;

    for (const file of files) {
      try {
        const meta = await extractVideoMetadata(file);
        const clip = {
          id: uid(),
          name: file.name,
          type: file.type || "video/mp4",
          size: file.size,
          duration: meta.duration,
          width: meta.width,
          height: meta.height,
          thumbDataUrl: meta.thumbDataUrl,
          blob: file,
          url: URL.createObjectURL(file),
          segments: [{ start: 0, end: meta.duration }],
          order: clips.length,
        };
        clips.push(clip);
      } catch (err) {
        console.error(err);
        alert(`Skipped "${file.name}" — unsupported or corrupted video.`);
      }
    }

    await saveAllClipsToDB();
    renderAll();
    if (currentPlayingIndex === -1 && clips.length > 0) {
      loadClipIntoPlayer(0, false);
    }
  }

  async function moveClip(index, targetIndex) {
    if (targetIndex < 0 || targetIndex >= clips.length || index === targetIndex) return;
    const [moved] = clips.splice(index, 1);
    clips.splice(targetIndex, 0, moved);

    if (currentPlayingIndex === index) {
      currentPlayingIndex = targetIndex;
    } else if (index < currentPlayingIndex && targetIndex >= currentPlayingIndex) {
      currentPlayingIndex--;
    } else if (index > currentPlayingIndex && targetIndex <= currentPlayingIndex) {
      currentPlayingIndex++;
    }

    await saveAllClipsToDB();
    renderAll();
  }

  async function removeClip(index) {
    const [removed] = clips.splice(index, 1);
    if (removed?.url) URL.revokeObjectURL(removed.url);

    if (clips.length === 0) {
      stopPlayer();
    } else if (currentPlayingIndex === index) {
      loadClipIntoPlayer(Math.min(index, clips.length - 1), false);
    } else if (currentPlayingIndex > index) {
      currentPlayingIndex--;
    }

    await saveAllClipsToDB();
    renderAll();
  }

  async function clearAllClips() {
    if (isCombining) return;
    clips.forEach((c) => c.url && URL.revokeObjectURL(c.url));
    clips = [];
    stopPlayer();
    await saveAllClipsToDB();
    renderAll();
  }

  // ── Rendering UI ──────────────────────────────────────────────────────────
  function renderAll() {
    const totalSec = clips.reduce((sum, c) => sum + getClipKeptDuration(c), 0);
    const loops = parseInt(loopCountSelect.value, 10) || 1;
    const hasClips = clips.length > 0;

    clipCountText.textContent = `${clips.length} ${clips.length === 1 ? "clip" : "clips"}`;
    totalDurationText.textContent = formatDuration(totalSec);
    finalDurationValue.textContent = formatDuration(totalSec * loops);
    sequenceSummaryValue.textContent = `${clips.length} ${clips.length === 1 ? "clip" : "clips"} × ${loops}`;

    clearAllBtn.disabled = !hasClips || isCombining;
    playSequenceBtn.disabled = !hasClips;
    unmutePreviewBtn.disabled = !hasClips;
    combineBtn.disabled = !hasClips || isCombining;
    emptyHint.hidden = hasClips;

    clipListEl.innerHTML = "";
    clips.forEach((clip, idx) => {
      const li = document.createElement("li");
      li.className = "clip-card";
      if (idx === currentPlayingIndex) li.classList.add("active-playing");
      li.draggable = !isCombining;
      li.dataset.index = String(idx);

      const keptSec = getClipKeptDuration(clip);
      const trimmed = isClipTrimmed(clip);
      const durationLabel = trimmed
        ? `${formatDuration(keptSec)} <span class="cut-badge" title="Original: ${formatDuration(clip.duration)}">✂ Cut</span>`
        : `${formatDuration(clip.duration)}`;

      li.innerHTML = `
        <div class="drag-handle" title="Drag to reorder">⋮⋮</div>
        <div class="order-badge">#${idx + 1}</div>
        <img class="clip-thumb" src="${clip.thumbDataUrl}" alt="Thumbnail for ${clip.name}" />
        <div class="clip-info">
          <div class="clip-name" title="${clip.name}">${clip.name}</div>
          <div class="clip-meta">
            <span>${durationLabel}</span>
            <span>${clip.width}×${clip.height}</span>
            <span>${formatBytes(clip.size)}</span>
          </div>
        </div>
        <div class="clip-actions">
          <button class="icon-btn cut-btn" data-action="cut" title="Cut / Trim or remove middle part" aria-label="Cut clip ${idx + 1}" ${isCombining ? "disabled" : ""}>✂ Cut</button>
          <button class="icon-btn" data-action="play" title="Preview this clip" aria-label="Preview clip ${idx + 1}">▶</button>
          <button class="icon-btn" data-action="up" title="Move Up (earlier)" aria-label="Move clip up" ${idx === 0 || isCombining ? "disabled" : ""}>↑</button>
          <button class="icon-btn" data-action="down" title="Move Down (later)" aria-label="Move clip down" ${idx === clips.length - 1 || isCombining ? "disabled" : ""}>↓</button>
          <button class="icon-btn danger" data-action="delete" title="Remove clip" aria-label="Remove clip" ${isCombining ? "disabled" : ""}>✕</button>
        </div>
      `;

      // Button events
      li.querySelector('[data-action="cut"]').addEventListener("click", () => openTrimModal(idx));
      li.querySelector('[data-action="play"]').addEventListener("click", () => {
        isSequencePlaying = true;
        loadClipIntoPlayer(idx, true);
      });
      li.querySelector('[data-action="up"]').addEventListener("click", () => moveClip(idx, idx - 1));
      li.querySelector('[data-action="down"]').addEventListener("click", () => moveClip(idx, idx + 1));
      li.querySelector('[data-action="delete"]').addEventListener("click", () => removeClip(idx));

      // Drag and drop events
      li.addEventListener("dragstart", (e) => {
        dragSourceIndex = idx;
        li.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      });
      li.addEventListener("dragend", () => {
        li.classList.remove("dragging");
        document.querySelectorAll(".clip-card.drag-target").forEach((el) => el.classList.remove("drag-target"));
        dragSourceIndex = null;
      });
      li.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (dragSourceIndex !== null && dragSourceIndex !== idx) {
          li.classList.add("drag-target");
        }
      });
      li.addEventListener("dragleave", () => {
        li.classList.remove("drag-target");
      });
      li.addEventListener("drop", async (e) => {
        e.preventDefault();
        li.classList.remove("drag-target");
        if (dragSourceIndex !== null && dragSourceIndex !== idx) {
          await moveClip(dragSourceIndex, idx);
        }
      });

      clipListEl.appendChild(li);
    });
  }

  // ── Preview Player ────────────────────────────────────────────────────────
  function stopPlayer() {
    isSequencePlaying = false;
    currentPlayingIndex = -1;
    previewPlayer.pause();
    previewPlayer.removeAttribute("src");
    previewPlayer.load();
    playerOverlay.hidden = false;
    nowPlayingBar.hidden = true;
  }

  function loadClipIntoPlayer(index, autoplay, segIndex = 0) {
    if (index < 0 || index >= clips.length) return;
    currentPlayingIndex = index;
    const clip = clips[index];
    const segs = getClipSegments(clip);
    currentSegmentIndex = Math.max(0, Math.min(segs.length - 1, segIndex));
    const seg = segs[currentSegmentIndex];

    const startPlaybackAtSeg = () => {
      previewPlayer.currentTime = seg.start;
      if (autoplay) {
        previewPlayer.play().catch(() => {});
      }
    };

    if (previewPlayer.src !== clip.url) {
      previewPlayer.src = clip.url;
      previewPlayer.onloadedmetadata = () => {
        previewPlayer.onloadedmetadata = null;
        startPlaybackAtSeg();
      };
    } else {
      startPlaybackAtSeg();
    }

    playerOverlay.hidden = true;
    nowPlayingBar.hidden = false;
    nowPlayingBadge.textContent = `Clip #${index + 1} of ${clips.length}`;
    nowPlayingName.textContent = clip.name;
    renderAll();
  }

  function advanceSequencePlayback() {
    if (!isSequencePlaying || clips.length === 0 || currentPlayingIndex < 0) return;
    const segs = getClipSegments(clips[currentPlayingIndex]);
    if (currentSegmentIndex + 1 < segs.length) {
      loadClipIntoPlayer(currentPlayingIndex, true, currentSegmentIndex + 1);
      return;
    }
    const nextClip = currentPlayingIndex + 1;
    if (nextClip < clips.length) {
      loadClipIntoPlayer(nextClip, true, 0);
    } else if (loopPreviewToggle.checked) {
      loadClipIntoPlayer(0, true, 0);
    } else {
      isSequencePlaying = false;
      previewPlayer.pause();
    }
  }

  previewPlayer.addEventListener("timeupdate", () => {
    if (!isSequencePlaying || currentPlayingIndex < 0 || !clips[currentPlayingIndex]) return;
    const segs = getClipSegments(clips[currentPlayingIndex]);
    const seg = segs[currentSegmentIndex];
    if (seg && previewPlayer.currentTime >= seg.end - 0.05) {
      advanceSequencePlayback();
    }
  });

  previewPlayer.addEventListener("ended", () => {
    advanceSequencePlayback();
  });

  playSequenceBtn.addEventListener("click", () => {
    if (clips.length === 0) return;
    isSequencePlaying = true;
    loadClipIntoPlayer(0, true);
  });

  unmutePreviewBtn.addEventListener("click", () => {
    previewPlayer.muted = !previewPlayer.muted;
    unmutePreviewBtn.textContent = previewPlayer.muted ? "Sound: Off" : "Sound: On";
  });

  // ── Progress Helpers ──────────────────────────────────────────────────────
  function setProgress(pct, status, note = "") {
    progressCard.hidden = false;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    progressPercent.textContent = `${clamped}%`;
    progressFill.style.width = `${clamped}%`;
    progressStatus.textContent = status;
    progressNote.textContent = note;
  }

  function showResult(blob, filename) {
    if (lastResultUrl) URL.revokeObjectURL(lastResultUrl);
    lastResultUrl = URL.createObjectURL(blob);

    resultCard.hidden = false;
    resultFileName.textContent = filename;
    resultMeta.textContent = `${formatBytes(blob.size)} · Ready to share or save`;
    manualDownloadLink.href = lastResultUrl;
    manualDownloadLink.download = filename;

    // Trigger immediate download
    const a = document.createElement("a");
    a.href = lastResultUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    // Also load combined video into preview player
    isSequencePlaying = false;
    currentPlayingIndex = -1;
    previewPlayer.src = lastResultUrl;
    previewPlayer.loop = loopPreviewToggle.checked;
    playerOverlay.hidden = true;
    nowPlayingBar.hidden = false;
    nowPlayingBadge.textContent = "Combined";
    nowPlayingName.textContent = filename;
    renderAll();
  }

  // ── Target Resolution Helper ──────────────────────────────────────────────
  function getTargetDimensions() {
    const val = resolutionSelect.value;
    if (val === "auto" && clips.length > 0) {
      // Ensure even dimensions for H.264 compatibility
      const w = clips[0].width % 2 === 0 ? clips[0].width : clips[0].width - 1;
      const h = clips[0].height % 2 === 0 ? clips[0].height : clips[0].height - 1;
      return { width: Math.max(320, w), height: Math.max(320, h) };
    }
    const [w, h] = val.split("x").map(Number);
    return { width: w || 1080, height: h || 1920 };
  }

  // ── Engine 1: FFmpeg.wasm (Single-Threaded, GitHub Pages Compatible) ──────
  let ffmpegInstance = null;

  async function loadFFmpeg() {
    if (ffmpegInstance) return ffmpegInstance;
    setProgress(5, "Loading FFmpeg MP4 engine...", "First-time load downloads ~25 MB from CDN");

    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js"),
      import("https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js"),
    ]);
    const ffmpeg = new FFmpeg();

    ffmpeg.on("progress", ({ progress }) => {
      if (typeof progress === "number" && progress >= 0 && progress <= 1) {
        setProgress(20 + progress * 75, "Combining videos into MP4...", "Encoding sequence & audio");
      }
    });

    const baseURL = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm";
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
    });

    ffmpegInstance = ffmpeg;
    return ffmpegInstance;
  }

  async function combineWithFFmpeg() {
    const ffmpeg = await loadFFmpeg();
    const { width, height } = getTargetDimensions();
    const fitMode = fitModeSelect.value;
    const loopCount = parseInt(loopCountSelect.value, 10) || 1;

    setProgress(12, "Preparing clips for FFmpeg...", `Target: ${width}×${height}`);

    const inputNames = [];
    for (let i = 0; i < clips.length; i++) {
      const ext = (clips[i].name.split(".").pop() || "mp4").toLowerCase();
      const fname = `input_${i}.${ext}`;
      const buf = new Uint8Array(await clips[i].blob.arrayBuffer());
      await ffmpeg.writeFile(fname, buf);
      inputNames.push(fname);
    }

    // Normalize each clip segment to identical resolution, fps, and pixel format
    const normalizedNames = [];
    const totalSegCount = clips.reduce((sum, c) => sum + getClipSegments(c).length, 0);
    let processedSegs = 0;

    for (let i = 0; i < inputNames.length; i++) {
      const segs = getClipSegments(clips[i]);
      const scaleFilter =
        fitMode === "cover"
          ? `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},setsar=1,fps=30,format=yuv420p`
          : `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30,format=yuv420p`;

      for (let s = 0; s < segs.length; s++) {
        const seg = segs[s];
        const segDur = Math.max(0.1, seg.end - seg.start);
        const outName = `norm_${i}_${s}.mp4`;

        // Try preserving audio; if clip has no audio stream, generate silent audio
        let code = await ffmpeg.exec([
          "-ss", seg.start.toFixed(3),
          "-t", segDur.toFixed(3),
          "-i", inputNames[i],
          "-vf", scaleFilter,
          "-c:v", "libx264",
          "-preset", "ultrafast",
          "-crf", "23",
          "-c:a", "aac",
          "-ar", "44100",
          "-ac", "2",
          "-shortest",
          outName,
        ]);
        if (code !== 0) {
          code = await ffmpeg.exec([
            "-ss", seg.start.toFixed(3),
            "-t", segDur.toFixed(3),
            "-i", inputNames[i],
            "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
            "-vf", scaleFilter,
            "-c:v", "libx264",
            "-preset", "ultrafast",
            "-crf", "23",
            "-c:a", "aac",
            "-shortest",
            outName,
          ]);
        }
        if (code !== 0) {
          throw new Error(`FFmpeg failed on clip #${i + 1} (exit ${code})`);
        }
        normalizedNames.push(outName);
        processedSegs++;
        setProgress(15 + (processedSegs / Math.max(1, totalSegCount)) * 55, `Processed part ${processedSegs} of ${totalSegCount}...`);
      }
    }

    // Build concat list repeated loopCount times
    const concatLines = [];
    for (let l = 0; l < loopCount; l++) {
      for (const name of normalizedNames) {
        concatLines.push(`file '${name}'`);
      }
    }
    await ffmpeg.writeFile("concat.txt", new TextEncoder().encode(concatLines.join("\n")));

    setProgress(80, "Merging all clips into 1 video...", `Loop ×${loopCount}`);
    const mergeCode = await ffmpeg.exec([
      "-f", "concat",
      "-safe", "0",
      "-i", "concat.txt",
      "-c", "copy",
      "-movflags", "+faststart",
      "output.mp4",
    ]);
    if (mergeCode !== 0) {
      throw new Error(`FFmpeg concat failed (exit ${mergeCode})`);
    }

    const data = await ffmpeg.readFile("output.mp4");
    // Cleanup virtual FS
    for (const f of [...inputNames, ...normalizedNames, "concat.txt", "output.mp4"]) {
      try { await ffmpeg.deleteFile(f); } catch {}
    }

    setProgress(100, "Done! Downloading your combined video.");
    return {
      blob: new Blob([data.buffer], { type: "video/mp4" }),
      filename: `loopmerge-${clips.length}clips-${loopCount}x.mp4`,
    };
  }

  // ── Engine 2: Native Browser Canvas + WebAudio + MediaRecorder ────────────
  async function combineWithCanvasRecorder() {
    const { width, height } = getTargetDimensions();
    const fitMode = fitModeSelect.value;
    const loopCount = parseInt(loopCountSelect.value, 10) || 1;
    const totalDuration = clips.reduce((s, c) => s + getClipKeptDuration(c), 0) * loopCount;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const hiddenVideo = document.createElement("video");
    hiddenVideo.playsInline = true;
    hiddenVideo.preload = "auto";
    hiddenVideo.crossOrigin = "anonymous";
    hiddenVideo.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0.001;pointer-events:none;";
    document.body.appendChild(hiddenVideo);

    const canvasStream = canvas.captureStream(30);
    let combinedStream = canvasStream;
    let audioCtx = null;

    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaElementSource(hiddenVideo);
      const dest = audioCtx.createMediaStreamDestination();
      source.connect(dest);
      const audioTracks = dest.stream.getAudioTracks();
      if (audioTracks.length > 0) {
        combinedStream = new MediaStream([...canvasStream.getVideoTracks(), ...audioTracks]);
      }
    } catch (err) {
      console.warn("Audio mixing unavailable, recording video track only:", err);
    }

    const mimeCandidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
      "video/mp4;codecs=avc1,mp4a.40.2",
      "video/mp4",
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
    const ext = mimeType.includes("mp4") ? "mp4" : "webm";

    const chunks = [];
    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: 5_000_000,
    });
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const stopPromise = new Promise((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    });

    recorder.start(250);
    let elapsedBeforeClip = 0;

    try {
      for (let l = 0; l < loopCount; l++) {
        for (let i = 0; i < clips.length; i++) {
          const clip = clips[i];
          const segs = getClipSegments(clip);

          for (let s = 0; s < segs.length; s++) {
            const seg = segs[s];
            const segDur = Math.max(0.1, seg.end - seg.start);
            setProgress(
              (elapsedBeforeClip / Math.max(0.1, totalDuration)) * 100,
              `Recording Loop ${l + 1}/${loopCount} — Clip #${i + 1}/${clips.length}` +
                (segs.length > 1 ? ` (Part ${s + 1}/${segs.length})` : ""),
              "Browser native mode records in real-time; keep this tab open."
            );

            await new Promise((resolve, reject) => {
              let rafId = 0;
              let intervalId = 0;
              let safetyTimeoutId = 0;
              let finished = false;

              const finishSegment = () => {
                if (finished) return;
                finished = true;
                cancelAnimationFrame(rafId);
                clearInterval(intervalId);
                clearTimeout(safetyTimeoutId);
                hiddenVideo.onended = null;
                hiddenVideo.onerror = null;
                hiddenVideo.pause();
                resolve();
              };

              const drawFrame = () => {
                if (finished) return;
                ctx.fillStyle = "#000000";
                ctx.fillRect(0, 0, width, height);

                const vw = hiddenVideo.videoWidth || width;
                const vh = hiddenVideo.videoHeight || height;
                const scale =
                  fitMode === "cover"
                    ? Math.max(width / vw, height / vh)
                    : Math.min(width / vw, height / vh);
                const dw = vw * scale;
                const dh = vh * scale;
                ctx.drawImage(hiddenVideo, (width - dw) / 2, (height - dh) / 2, dw, dh);

                const segElapsed = Math.max(0, (hiddenVideo.currentTime || seg.start) - seg.start);
                const currentTotal = elapsedBeforeClip + Math.min(segDur, segElapsed);
                const pct = (currentTotal / Math.max(0.1, totalDuration)) * 100;
                progressPercent.textContent = `${Math.min(99, Math.round(pct))}%`;
                progressFill.style.width = `${Math.min(99, pct)}%`;

                if (hiddenVideo.currentTime >= seg.end - 0.04) {
                  finishSegment();
                  return;
                }
              };

              const tickRaf = () => {
                if (finished) return;
                drawFrame();
                if (!hiddenVideo.paused && !hiddenVideo.ended) {
                  rafId = requestAnimationFrame(tickRaf);
                }
              };

              hiddenVideo.onended = finishSegment;
              hiddenVideo.onerror = () => {
                if (finished) return;
                finished = true;
                cancelAnimationFrame(rafId);
                clearInterval(intervalId);
                clearTimeout(safetyTimeoutId);
                reject(new Error(`Playback failed on ${clip.name}`));
              };

              const startPlaying = () => {
                if (finished) return;
                safetyTimeoutId = setTimeout(finishSegment, (segDur + 3) * 1000);
                intervalId = setInterval(drawFrame, 33);
                hiddenVideo.play().then(() => {
                  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
                  tickRaf();
                }).catch((err) => {
                  if (finished) return;
                  finished = true;
                  clearInterval(intervalId);
                  clearTimeout(safetyTimeoutId);
                  reject(err);
                });
              };

              const beginAtSegment = () => {
                if (Math.abs((hiddenVideo.currentTime || 0) - seg.start) < 0.08) {
                  startPlaying();
                } else {
                  let seekDone = false;
                  const onSeekReady = () => {
                    if (seekDone) return;
                    seekDone = true;
                    hiddenVideo.onseeked = null;
                    startPlaying();
                  };
                  hiddenVideo.onseeked = onSeekReady;
                  hiddenVideo.currentTime = seg.start;
                  setTimeout(onSeekReady, 1200);
                }
              };

              if (hiddenVideo.src !== clip.url) {
                hiddenVideo.onloadeddata = () => {
                  hiddenVideo.onloadeddata = null;
                  beginAtSegment();
                };
                hiddenVideo.src = clip.url;
              } else {
                beginAtSegment();
              }
            });

            elapsedBeforeClip += segDur;
          }
        }
      }
    } finally {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
      hiddenVideo.removeAttribute("src");
      hiddenVideo.load();
      hiddenVideo.remove();
    }

    const blob = await stopPromise;
    if (audioCtx) {
      try { await audioCtx.close(); } catch {}
    }

    setProgress(100, "Done! Downloading your combined video.");
    return {
      blob,
      filename: `loopmerge-${clips.length}clips-${loopCount}x.${ext}`,
    };
  }

  // ── Combine Orchestrator ──────────────────────────────────────────────────
  async function startCombine() {
    if (clips.length === 0 || isCombining) return;
    isCombining = true;
    resultCard.hidden = true;
    previewPlayer.pause();
    renderAll();

    const engine = engineSelect.value;
    try {
      let result;
      if (engine === "canvas") {
        result = await combineWithCanvasRecorder();
      } else if (engine === "ffmpeg") {
        result = await combineWithFFmpeg();
      } else {
        // Auto: try FFmpeg MP4 first, fall back to native browser recorder if offline/blocked
        try {
          result = await combineWithFFmpeg();
        } catch (ffmpegErr) {
          console.warn("FFmpeg failed, falling back to browser recorder:", ffmpegErr);
          setProgress(5, "Switching to Browser Native Engine...", "FFmpeg CDN unavailable; recording locally");
          result = await combineWithCanvasRecorder();
        }
      }
      showResult(result.blob, result.filename);
    } catch (err) {
      console.error(err);
      setProgress(0, "Combine failed", err.message || "Please try Browser Native mode.");
    } finally {
      isCombining = false;
      renderAll();
    }
  }

  // ── Event Listeners ───────────────────────────────────────────────────────
  videoInput.addEventListener("change", (e) => {
    if (e.target.files?.length) {
      handleFiles(e.target.files);
      videoInput.value = "";
    }
  });

  dropzone.addEventListener("click", () => videoInput.click());
  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      videoInput.click();
    }
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("drag-over");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("drag-over");
    if (e.dataTransfer?.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  });

  clearAllBtn.addEventListener("click", clearAllClips);
  loopCountSelect.addEventListener("change", renderAll);
  combineBtn.addEventListener("click", startCombine);

  // ── Video Cut & Trim Editor ───────────────────────────────────────────────
  function getDraftRange() {
    const clip = clips[trimClipIndex];
    const dur = clip ? Math.max(0.1, clip.duration) : 1;
    let a = Math.max(0, Math.min(dur, parseFloat(trimStartInput.value) || 0));
    let b = Math.max(0, Math.min(dur, parseFloat(trimEndInput.value) || dur));
    if (b < a) [a, b] = [b, a];
    return { a, b, dur };
  }

  function renderTrimTimeline() {
    const clip = clips[trimClipIndex];
    if (!clip) return;
    const dur = Math.max(0.1, clip.duration);
    const { a, b } = getDraftRange();
    const cur = trimVideo.currentTime || 0;

    trimSeekSlider.max = String(dur);
    trimSeekSlider.value = String(cur);
    trimTimeReadout.textContent = `${formatPreciseTime(cur)} / ${formatPreciseTime(dur)}`;
    trimKeptDurationText.textContent = `Kept: ${formatPreciseTime(getSegmentsDuration(draftSegments))}`;

    // Render kept segments + selection A->B + playhead
    let html = "";
    for (const seg of draftSegments) {
      const left = (seg.start / dur) * 100;
      const widthPct = ((seg.end - seg.start) / dur) * 100;
      html += `<div class="timeline-kept-seg" style="left:${left}%;width:${widthPct}%"></div>`;
    }
    const selLeft = (a / dur) * 100;
    const selWidth = Math.max(0.5, ((b - a) / dur) * 100);
    html += `<div class="timeline-selection-box" style="left:${selLeft}%;width:${selWidth}%"></div>`;
    html += `<div class="timeline-playhead" style="left:${(cur / dur) * 100}%"></div>`;
    trimTimelineBar.innerHTML = html;

    const partsText = draftSegments
      .map((s) => `${formatPreciseTime(s.start)}–${formatPreciseTime(s.end)}`)
      .join("  +  ");
    trimSegmentsSummary.textContent = `Kept parts (${draftSegments.length}): ${partsText}`;
  }

  function openTrimModal(index) {
    if (index < 0 || index >= clips.length || isCombining) return;
    previewPlayer.pause();
    isSequencePlaying = false;

    trimClipIndex = index;
    const clip = clips[index];
    draftSegments = getClipSegments(clip).map((s) => ({ ...s }));
    isPreviewingCutResult = false;
    previewCutSegIdx = 0;

    trimClipTitle.textContent = `${clip.name} (Original: ${formatPreciseTime(clip.duration)})`;
    trimStartInput.max = clip.duration.toFixed(1);
    trimEndInput.max = clip.duration.toFixed(1);
    trimStartInput.value = draftSegments[0].start.toFixed(1);
    trimEndInput.value = draftSegments[draftSegments.length - 1].end.toFixed(1);

    trimVideo.src = clip.url;
    trimVideo.currentTime = 0;
    trimPlayBtn.textContent = "▶ Play";
    trimModal.hidden = false;
    renderTrimTimeline();
  }

  function closeTrimModal() {
    trimVideo.pause();
    trimVideo.removeAttribute("src");
    trimVideo.load();
    isPreviewingCutResult = false;
    trimModal.hidden = true;
    trimClipIndex = -1;
  }

  function seekTrimVideo(newTime) {
    const clip = clips[trimClipIndex];
    if (!clip) return;
    isPreviewingCutResult = false;
    trimVideo.currentTime = Math.max(0, Math.min(clip.duration, newTime));
    renderTrimTimeline();
  }

  trimPlayBtn.addEventListener("click", () => {
    isPreviewingCutResult = false;
    if (trimVideo.paused) {
      trimVideo.play().catch(() => {});
    } else {
      trimVideo.pause();
    }
  });

  trimVideo.addEventListener("play", () => {
    trimPlayBtn.textContent = "⏸ Pause";
  });
  trimVideo.addEventListener("pause", () => {
    trimPlayBtn.textContent = "▶ Play";
  });

  trimVideo.addEventListener("timeupdate", () => {
    if (isPreviewingCutResult && draftSegments[previewCutSegIdx]) {
      const seg = draftSegments[previewCutSegIdx];
      if (trimVideo.currentTime >= seg.end - 0.05) {
        if (previewCutSegIdx + 1 < draftSegments.length) {
          previewCutSegIdx++;
          trimVideo.currentTime = draftSegments[previewCutSegIdx].start;
        } else {
          isPreviewingCutResult = false;
          trimVideo.pause();
        }
      }
    }
    renderTrimTimeline();
  });

  trimSeekSlider.addEventListener("input", () => {
    seekTrimVideo(parseFloat(trimSeekSlider.value) || 0);
  });

  trimTimelineBar.addEventListener("click", (e) => {
    const clip = clips[trimClipIndex];
    if (!clip) return;
    const rect = trimTimelineBar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTrimVideo(ratio * clip.duration);
  });

  trimBack1Btn.addEventListener("click", () => seekTrimVideo((trimVideo.currentTime || 0) - 1));
  trimBack01Btn.addEventListener("click", () => seekTrimVideo((trimVideo.currentTime || 0) - 0.1));
  trimFwd01Btn.addEventListener("click", () => seekTrimVideo((trimVideo.currentTime || 0) + 0.1));
  trimFwd1Btn.addEventListener("click", () => seekTrimVideo((trimVideo.currentTime || 0) + 1));

  setStartHereBtn.addEventListener("click", () => {
    trimStartInput.value = (trimVideo.currentTime || 0).toFixed(1);
    renderTrimTimeline();
  });
  setEndHereBtn.addEventListener("click", () => {
    trimEndInput.value = (trimVideo.currentTime || 0).toFixed(1);
    renderTrimTimeline();
  });

  trimStartInput.addEventListener("input", renderTrimTimeline);
  trimEndInput.addEventListener("input", renderTrimTimeline);

  applyKeepRangeBtn.addEventListener("click", () => {
    const { a, b } = getDraftRange();
    if (b - a < 0.2) {
      alert("Please select at least 0.2 seconds between Point A and Point B.");
      return;
    }
    draftSegments = [{ start: a, end: b }];
    renderTrimTimeline();
  });

  applyCutMiddleBtn.addEventListener("click", () => {
    const { a, b } = getDraftRange();
    if (b - a < 0.2) {
      alert("Please select at least 0.2 seconds between Point A and Point B to cut out.");
      return;
    }
    const nextSegs = [];
    for (const seg of draftSegments) {
      if (b <= seg.start || a >= seg.end) {
        nextSegs.push(seg);
      } else {
        if (a - seg.start >= 0.15) nextSegs.push({ start: seg.start, end: a });
        if (seg.end - b >= 0.15) nextSegs.push({ start: b, end: seg.end });
      }
    }
    if (nextSegs.length === 0) {
      alert("You cannot cut out the entire video — at least 0.2s must remain.");
      return;
    }
    draftSegments = nextSegs;
    renderTrimTimeline();
  });

  previewCutResultBtn.addEventListener("click", () => {
    if (draftSegments.length === 0) return;
    isPreviewingCutResult = true;
    previewCutSegIdx = 0;
    trimVideo.currentTime = draftSegments[0].start;
    trimVideo.play().catch(() => {});
  });

  trimResetBtn.addEventListener("click", () => {
    const clip = clips[trimClipIndex];
    if (!clip) return;
    draftSegments = [{ start: 0, end: clip.duration }];
    trimStartInput.value = "0.0";
    trimEndInput.value = clip.duration.toFixed(1);
    renderTrimTimeline();
  });

  trimCloseBtn.addEventListener("click", closeTrimModal);
  trimCancelBtn.addEventListener("click", closeTrimModal);

  trimSaveBtn.addEventListener("click", async () => {
    const clip = clips[trimClipIndex];
    if (!clip) return;
    clip.segments = normalizeSegments(draftSegments, clip.duration);
    await saveAllClipsToDB();
    const savedIndex = trimClipIndex;
    closeTrimModal();
    renderAll();
    if (currentPlayingIndex === savedIndex) {
      loadClipIntoPlayer(savedIndex, false, 0);
    }
  });

  // Initialize from IndexedDB
  loadClipsFromDB();
})();
