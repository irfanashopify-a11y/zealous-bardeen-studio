import math
import subprocess
import wave
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1080, 1920
FPS = 30
DURATION = 16.0
TOTAL_FRAMES = int(FPS * DURATION)
SAMPLE_RATE = 44100
AUDIO_FILE = "day1_audio.wav"
OUTPUT_FILE = "day1_cookie_short.mp4"

SCENES = [
    r"C:\Users\DELL\.gemini\antigravity\brain\cc787c64-d4b6-4aa8-a847-53a991c33166\scene1_1796478627198.jpg",
    r"C:\Users\DELL\.gemini\antigravity\brain\cc787c64-d4b6-4aa8-a847-53a991c33166\scene2_1796478645755.jpg",
    r"C:\Users\DELL\.gemini\antigravity\brain\cc787c64-d4b6-4aa8-a847-53a991c33166\scene3_1796478627202.jpg",
]

# Timeline: (start, end, scene_idx, zoom_start, zoom_end, caption_line1, caption_line2)
SEGMENTS = [
    (0.0, 3.8, 0, 1.00, 1.12, "WHO ATE MY", "LAST COOKIE?! 😱"),
    (3.8, 8.2, 1, 1.08, 1.00, "IT WASN'T ME...", "I SWEAR! 🐶🥺"),
    (8.2, 13.0, 2, 1.00, 1.14, "WAIT FOR IT...", "*BURP!* 😂🍪"),
    (13.0, 16.0, 0, 1.12, 1.00, "CAUGHT RED-", "PAWED! 😭❤️"),
]


def get_font(size: int) -> ImageFont.FreeTypeFont:
    for path in [
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/calibrib.ttf",
    ]:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


FONT_CAP = get_font(76)


def generate_audio():
    """Synthesize cheerful copyright-free marimba/ukulele music + comedic SFX."""
    n_samples = int(SAMPLE_RATE * DURATION)
    t = np.linspace(0, DURATION, n_samples, endpoint=False)
    audio = np.zeros(n_samples, dtype=np.float32)

    # Cheerful C-major pentatonic melody (frequencies in Hz)
    notes = [523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 523.25]
    beat_dur = 0.25  # 120 BPM eighth notes
    for i in range(int(DURATION / beat_dur)):
        start_s = i * beat_dur
        idx0 = int(start_s * SAMPLE_RATE)
        idx1 = min(n_samples, idx0 + int(0.22 * SAMPLE_RATE))
        nt = np.linspace(0, (idx1 - idx0) / SAMPLE_RATE, idx1 - idx0, endpoint=False)
        freq = notes[i % len(notes)]
        env = np.exp(-10.0 * nt)
        tone = (np.sin(2 * np.pi * freq * nt) + 0.3 * np.sin(4 * np.pi * freq * nt)) * env
        audio[idx0:idx1] += 0.18 * tone

    # Soft warm bassline
    bass_notes = [130.81, 164.81, 196.00, 146.83]
    for i in range(int(DURATION / 1.0)):
        idx0 = int(i * SAMPLE_RATE)
        idx1 = min(n_samples, idx0 + int(0.9 * SAMPLE_RATE))
        bt = np.linspace(0, (idx1 - idx0) / SAMPLE_RATE, idx1 - idx0, endpoint=False)
        freq = bass_notes[i % len(bass_notes)]
        env = np.exp(-2.5 * bt)
        audio[idx0:idx1] += 0.14 * np.sin(2 * np.pi * freq * bt) * env

    # Pop/whoosh SFX at scene transitions
    for trans_t in [3.8, 8.2, 13.0]:
        idx0 = int(trans_t * SAMPLE_RATE)
        idx1 = min(n_samples, idx0 + int(0.15 * SAMPLE_RATE))
        st = np.linspace(0, (idx1 - idx0) / SAMPLE_RATE, idx1 - idx0, endpoint=False)
        freq_sweep = 300 + 600 * (st / 0.15)
        audio[idx0:idx1] += 0.25 * np.sin(2 * np.pi * freq_sweep * st) * np.exp(-15 * st)

    # Comedic boing/burp SFX at 9.2s
    idx0 = int(9.2 * SAMPLE_RATE)
    idx1 = min(n_samples, idx0 + int(0.35 * SAMPLE_RATE))
    bt = np.linspace(0, (idx1 - idx0) / SAMPLE_RATE, idx1 - idx0, endpoint=False)
    boing_freq = 180 + 120 * np.sin(2 * np.pi * 12 * bt)
    audio[idx0:idx1] += 0.35 * np.sin(2 * np.pi * boing_freq * bt) * np.exp(-6 * bt)

    # Normalize & save WAV
    peak = np.max(np.abs(audio))
    if peak > 0:
        audio = audio / peak * 0.85
    pcm = (audio * 32767).astype(np.int16)
    with wave.open(AUDIO_FILE, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())


def load_and_fit(path: str) -> Image.Image:
    im = Image.open(path).convert("RGB")
    # Fit/crop to 1080x1920
    src_ratio = im.width / im.height
    dst_ratio = WIDTH / HEIGHT
    if src_ratio > dst_ratio:
        new_h = HEIGHT
        new_w = int(HEIGHT * src_ratio)
    else:
        new_w = WIDTH
        new_h = int(WIDTH / src_ratio)
    im = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
    left = (new_w - WIDTH) // 2
    top = (new_h - HEIGHT) // 2
    return im.crop((left, top, left + WIDTH, top + HEIGHT))


def draw_caption(img: Image.Image, line1: str, line2: str, seg_progress: float) -> Image.Image:
    draw = ImageDraw.Draw(img)
    pop = min(1.0, seg_progress / 0.12)
    y_shift = int((1.0 - pop) * 30)
    y_base = HEIGHT - 340 + y_shift

    for idx, (text, color) in enumerate([(line1, (255, 255, 255)), (line2, (250, 204, 21))]):
        bbox = draw.textbbox((0, 0), text, font=FONT_CAP)
        tw = bbox[2] - bbox[0]
        x = (WIDTH - tw) // 2
        y = y_base + idx * 92
        # Thick black outline for high-contrast Shorts readability
        for dx in (-4, 0, 4):
            for dy in (-4, 0, 4):
                if dx != 0 or dy != 0:
                    draw.text((x + dx, y + dy), text, font=FONT_CAP, fill=(0, 0, 0))
        draw.text((x, y), text, font=FONT_CAP, fill=color)
    return img


def render_zoom(base_im: Image.Image, zoom: float) -> Image.Image:
    if abs(zoom - 1.0) < 0.001:
        return base_im.copy()
    cw = int(WIDTH / zoom)
    ch = int(HEIGHT / zoom)
    left = (WIDTH - cw) // 2
    top = (HEIGHT - ch) // 2
    arr = np.asarray(base_im)[top : top + ch, left : left + cw]
    resized = cv2.resize(arr, (WIDTH, HEIGHT), interpolation=cv2.INTER_LINEAR)
    return Image.fromarray(resized)


def main():
    generate_audio()
    loaded = [load_and_fit(p) for p in SCENES]

    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{WIDTH}x{HEIGHT}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-i", AUDIO_FILE,
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "18",
        "-preset", "fast",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        OUTPUT_FILE,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

    for f in range(TOTAL_FRAMES):
        t = f / FPS
        seg = SEGMENTS[-1]
        for s in SEGMENTS:
            if s[0] <= t < s[1]:
                seg = s
                break
        s_start, s_end, s_idx, z0, z1, l1, l2 = seg
        p = (t - s_start) / (s_end - s_start)
        zoom = z0 + (z1 - z0) * p
        frame_im = render_zoom(loaded[s_idx], zoom)
        frame_im = draw_caption(frame_im, l1, l2, p)
        proc.stdin.write(frame_im.tobytes())

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg failed ({ret})")
    print(f"Rendered {OUTPUT_FILE} ({TOTAL_FRAMES} frames, {DURATION}s)")


if __name__ == "__main__":
    main()
