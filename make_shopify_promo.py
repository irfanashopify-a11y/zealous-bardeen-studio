import math
import subprocess
import wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1080, 1920
FPS = 30
DURATION = 14.0
TOTAL_FRAMES = int(FPS * DURATION)
SAMPLE_RATE = 44100
BGM_FILE = "shopify_bgm.wav"
VOICE_FILE = "shopify_voice.mp3"
OUTPUT_FILE = "shopify_promo.mp4"

# Brand Palette
BG_TOP = (10, 17, 24)
BG_BOT = (16, 32, 28)
GREEN = (149, 191, 71)       # #95BF47
EMERALD = (16, 185, 129)     # #10B981
DARK_GREEN = (0, 128, 96)    # #008060
WHITE = (248, 250, 252)
MUTED = (148, 163, 184)
CARD_BG = (20, 30, 38)


def ease_out_expo(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 if t == 1.0 else 1.0 - math.pow(2.0, -10.0 * t)


def ease_out_back(t: float) -> float:
    t = max(0.0, min(1.0, t))
    c1 = 1.70158
    c3 = c1 + 1.0
    return 1.0 + c3 * math.pow(t - 1.0, 3) + c1 * math.pow(t - 1.0, 2)


def ease_in_out_cubic(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 4 * t * t * t if t < 0.5 else 1 - math.pow(-2 * t + 2, 3) / 2


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def get_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    candidates = (
        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"]
        if bold
        else ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]
    )
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


FONT_XL = get_font(92, bold=True)
FONT_LG = get_font(64, bold=True)
FONT_MD = get_font(44, bold=True)
FONT_SM = get_font(34, bold=False)
FONT_NUM = get_font(84, bold=True)

# Precompute gradient background
yg = np.linspace(0, 1, HEIGHT)[:, None]
bg_r = (BG_TOP[0] + (BG_BOT[0] - BG_TOP[0]) * yg).astype(np.uint8)
bg_g = (BG_TOP[1] + (BG_BOT[1] - BG_TOP[1]) * yg).astype(np.uint8)
bg_b = (BG_TOP[2] + (BG_BOT[2] - BG_TOP[2]) * yg).astype(np.uint8)
BASE_BG = np.broadcast_to(np.dstack([bg_r, bg_g, bg_b]), (HEIGHT, WIDTH, 3)).copy()

rng = np.random.default_rng(101)
PARTICLES = [
    {
        "x": rng.uniform(40, WIDTH - 40),
        "y": rng.uniform(0, HEIGHT),
        "r": rng.uniform(3, 7),
        "vy": rng.uniform(-45, -18),
        "alpha": int(rng.integers(35, 95)),
        "color": GREEN if i % 2 == 0 else EMERALD,
    }
    for i in range(30)
]


def draw_centered_text(draw: ImageDraw.ImageDraw, text: str, cx: float, cy: float, font, fill):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text((cx - tw / 2, cy - th / 2 - bbox[1] / 2), text, font=font, fill=fill)


def generate_bgm():
    """Create a subtle, modern corporate beat + whoosh SFX under the voiceover."""
    n = int(SAMPLE_RATE * DURATION)
    audio = np.zeros(n, dtype=np.float32)

    # Soft pulsing chord pad (120 BPM)
    chords = [
        [261.63, 329.63, 392.00],  # C major
        [220.00, 261.63, 329.63],  # A minor
        [174.61, 220.00, 261.63],  # F major
        [196.00, 246.94, 293.66],  # G major
    ]
    beat = 0.5
    for i in range(int(DURATION / beat)):
        idx0 = int(i * beat * SAMPLE_RATE)
        idx1 = min(n, idx0 + int(0.45 * SAMPLE_RATE))
        bt = np.linspace(0, (idx1 - idx0) / SAMPLE_RATE, idx1 - idx0, endpoint=False)
        chord = chords[(i // 4) % len(chords)]
        env = np.exp(-4.0 * bt)
        sig = sum(np.sin(2 * np.pi * f * bt) for f in chord) / 3.0
        audio[idx0:idx1] += 0.14 * sig * env

    # Subtle kick pulse on every beat
    for i in range(int(DURATION / beat)):
        idx0 = int(i * beat * SAMPLE_RATE)
        idx1 = min(n, idx0 + int(0.12 * SAMPLE_RATE))
        kt = np.linspace(0, (idx1 - idx0) / SAMPLE_RATE, idx1 - idx0, endpoint=False)
        f_kick = 110 * np.exp(-22 * kt) + 45
        audio[idx0:idx1] += 0.22 * np.sin(2 * np.pi * f_kick * kt) * np.exp(-16 * kt)

    # Transition whoosh SFX at 2.8s, 7.0s, 11.2s
    for wt in [2.8, 7.0, 11.2]:
        idx0 = int(wt * SAMPLE_RATE)
        idx1 = min(n, idx0 + int(0.22 * SAMPLE_RATE))
        st = np.linspace(0, (idx1 - idx0) / SAMPLE_RATE, idx1 - idx0, endpoint=False)
        noise = np.random.default_rng(int(wt * 10)).uniform(-1, 1, len(st))
        env = np.sin(np.pi * st / 0.22)
        audio[idx0:idx1] += 0.18 * noise * env

    peak = np.max(np.abs(audio))
    if peak > 0:
        audio = audio / peak * 0.75
    pcm = (audio * 32767).astype(np.int16)
    with wave.open(BGM_FILE, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())


def draw_shopping_bag(draw: ImageDraw.ImageDraw, cx: float, cy: float, scale: float, alpha: int):
    w = 150 * scale
    h = 170 * scale
    x0, y0 = cx - w / 2, cy - h / 2
    x1, y1 = cx + w / 2, cy + h / 2
    # Bag body
    draw.rounded_rectangle(
        [x0, y0 + 25 * scale, x1, y1],
        radius=int(24 * scale),
        fill=GREEN + (alpha,),
    )
    # Bag handle
    hw = 70 * scale
    hh = 55 * scale
    draw.arc(
        [cx - hw / 2, y0 - 15 * scale, cx + hw / 2, y0 + hh],
        start=180,
        end=360,
        fill=WHITE + (alpha,),
        width=max(2, int(10 * scale)),
    )
    # "S" mark
    draw_centered_text(draw, "S", cx, cy + 20 * scale, get_font(int(88 * scale), bold=True), BG_TOP + (alpha,))


def render_frame(frame_idx: int) -> bytes:
    t = frame_idx / FPS
    img = Image.fromarray(BASE_BG, mode="RGB").convert("RGBA")
    ov = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(ov)

    # Subtle animated grid lines
    grid_alpha = 22
    for gx in range(0, WIDTH, 120):
        draw.line([(gx, 0), (gx, HEIGHT)], fill=(149, 191, 71, grid_alpha), width=1)
    scroll_y = int((t * 40) % 120)
    for gy in range(-120, HEIGHT + 120, 120):
        draw.line([(0, gy + scroll_y), (WIDTH, gy + scroll_y)], fill=(149, 191, 71, grid_alpha), width=1)

    # Floating particles
    for p in PARTICLES:
        px = p["x"]
        py = (p["y"] + p["vy"] * t) % HEIGHT
        r = p["r"]
        draw.ellipse([px - r, py - r, px + r, py + r], fill=p["color"] + (p["alpha"],))

    # SCENE 1: 0.0s - 2.8s (Launch Your Online Store in Minutes)
    if t < 3.05:
        p_in = ease_out_expo(t / 0.65)
        p_out = ease_in_out_cubic((t - 2.55) / 0.45) if t > 2.55 else 0.0
        a = int(255 * p_in * (1.0 - p_out))
        if a > 2:
            bag_scale = ease_out_back(t / 0.6) * (1.0 - 0.15 * p_out)
            draw_shopping_bag(draw, WIDTH / 2, HEIGHT / 2 - 220, bag_scale, a)

            y_shift = lerp(60, 0, p_in) - lerp(0, 40, p_out)
            draw_centered_text(draw, "LAUNCH YOUR", WIDTH / 2, HEIGHT / 2 + 20 + y_shift, FONT_XL, WHITE + (a,))
            draw_centered_text(draw, "ONLINE STORE", WIDTH / 2, HEIGHT / 2 + 125 + y_shift, FONT_XL, GREEN + (a,))

            pill_p = ease_out_expo((t - 0.4) / 0.6)
            if pill_p > 0.05:
                pw, ph = 380 * pill_p, 74
                draw.rounded_rectangle(
                    [WIDTH / 2 - pw / 2, HEIGHT / 2 + 230 + y_shift, WIDTH / 2 + pw / 2, HEIGHT / 2 + 230 + ph + y_shift],
                    radius=37,
                    fill=DARK_GREEN + (int(a * 0.9),),
                    outline=GREEN + (a,),
                    width=3,
                )
                if pill_p > 0.5:
                    draw_centered_text(draw, "IN MINUTES", WIDTH / 2, HEIGHT / 2 + 267 + y_shift, FONT_MD, WHITE + (a,))

    # SCENE 2: 2.75s - 7.1s (3 Feature Cards)
    if 2.75 <= t < 7.25:
        p_out = ease_in_out_cubic((t - 6.75) / 0.45) if t > 6.75 else 0.0
        head_in = ease_out_expo((t - 2.75) / 0.5)
        ha = int(255 * head_in * (1.0 - p_out))
        if ha > 2:
            draw_centered_text(draw, "EVERYTHING YOU NEED", WIDTH / 2, 340 + lerp(40, 0, head_in), FONT_LG, WHITE + (ha,))

        cards = [
            ("CUSTOM THEMES", "Stand out with modern designs", 3.1),
            ("FAST CHECKOUT", "Convert visitors in one tap", 4.1),
            ("GLOBAL PAYMENTS", "Sell in 130+ currencies", 5.1),
        ]
        cw, ch = 880, 210
        cx0 = (WIDTH - cw) / 2
        for idx, (title, sub, delay) in enumerate(cards):
            ci = ease_out_expo((t - delay) / 0.55)
            ca = int(255 * ci * (1.0 - p_out))
            if ca > 2:
                cy = 520 + idx * 270 + lerp(80, 0, ci) - lerp(0, 50, p_out)
                draw.rounded_rectangle(
                    [cx0, cy, cx0 + cw, cy + ch],
                    radius=28,
                    fill=CARD_BG + (int(ca * 0.92),),
                    outline=GREEN + (ca,),
                    width=3,
                )
                # Green check circle
                ccx, ccy = cx0 + 85, cy + ch / 2
                draw.ellipse([ccx - 36, ccy - 36, ccx + 36, ccy + 36], fill=DARK_GREEN + (ca,))
                draw_centered_text(draw, "✓", ccx, ccy, FONT_MD, WHITE + (ca,))
                draw.text((cx0 + 155, cy + 48), title, font=FONT_MD, fill=WHITE + (ca,))
                draw.text((cx0 + 155, cy + 118), sub, font=FONT_SM, fill=MUTED + (ca,))

    # SCENE 3: 7.0s - 11.3s (Live Sales Dashboard & Rising Bars)
    if 7.0 <= t < 11.45:
        p_in = ease_out_expo((t - 7.0) / 0.6)
        p_out = ease_in_out_cubic((t - 10.95) / 0.45) if t > 10.95 else 0.0
        a = int(255 * p_in * (1.0 - p_out))
        if a > 2:
            y_off = lerp(60, 0, p_in) - lerp(0, 40, p_out)
            draw_centered_text(draw, "TRACK SALES LIVE", WIDTH / 2, 340 + y_off, FONT_LG, WHITE + (a,))

            # Dashboard Card
            dw, dh = 900, 760
            dx0, dy0 = (WIDTH - dw) / 2, 470 + y_off
            draw.rounded_rectangle(
                [dx0, dy0, dx0 + dw, dy0 + dh],
                radius=34,
                fill=CARD_BG + (int(a * 0.95),),
                outline=EMERALD + (a,),
                width=3,
            )
            draw.text((dx0 + 60, dy0 + 50), "TOTAL REVENUE", font=FONT_SM, fill=MUTED + (a,))
            rev_prog = ease_out_expo((t - 7.2) / 2.2)
            rev_val = int(12480 * rev_prog)
            draw.text((dx0 + 60, dy0 + 100), f"${rev_val:,}", font=FONT_NUM, fill=GREEN + (a,))

            # +248% badge
            draw.rounded_rectangle(
                [dx0 + 610, dy0 + 110, dx0 + 840, dy0 + 175],
                radius=20,
                fill=DARK_GREEN + (a,),
            )
            draw_centered_text(draw, "+248% ↑", dx0 + 725, dy0 + 142, FONT_SM, WHITE + (a,))

            # 5 Animated Bars
            bar_heights = [160, 230, 310, 390, 470]
            bw = 110
            gap = 45
            bx_start = dx0 + (dw - (5 * bw + 4 * gap)) / 2
            base_y = dy0 + dh - 70
            for i, max_h in enumerate(bar_heights):
                bp = ease_out_expo((t - (7.3 + i * 0.14)) / 0.75)
                bh = max_h * bp
                bx0 = bx_start + i * (bw + gap)
                col = GREEN if i == 4 else DARK_GREEN
                if bh > 4:
                    draw.rounded_rectangle(
                        [bx0, base_y - bh, bx0 + bw, base_y],
                        radius=16,
                        fill=col + (a,),
                    )

    # SCENE 4: 11.2s - 14.0s (CTA Finale)
    if t >= 11.1:
        p_in = ease_out_expo((t - 11.1) / 0.55)
        fade_out = 1.0 - max(0.0, (t - (DURATION - 0.45)) / 0.45) if t > DURATION - 0.45 else 1.0
        a = int(255 * p_in * fade_out)
        if a > 2:
            y_off = lerp(60, 0, p_in)
            draw_shopping_bag(draw, WIDTH / 2, HEIGHT / 2 - 240 + y_off, ease_out_back((t - 11.1) / 0.6), a)
            draw_centered_text(draw, "START YOUR", WIDTH / 2, HEIGHT / 2 - 20 + y_off, FONT_LG, WHITE + (a,))
            draw_centered_text(draw, "DREAM BRAND", WIDTH / 2, HEIGHT / 2 + 65 + y_off, FONT_XL, GREEN + (a,))

            pulse = 1.0 + 0.04 * math.sin(t * 8.0)
            bw, bh = 540 * pulse, 110 * pulse
            bx0, by0 = WIDTH / 2 - bw / 2, HEIGHT / 2 + 210 - bh / 2 + y_off
            draw.rounded_rectangle(
                [bx0, by0, bx0 + bw, by0 + bh],
                radius=55,
                fill=GREEN + (a,),
            )
            draw_centered_text(draw, "TRY SHOPIFY TODAY", WIDTH / 2, HEIGHT / 2 + 210 + y_off, FONT_MD, BG_TOP + (a,))

    composed = Image.alpha_composite(img, ov).convert("RGB")
    return composed.tobytes()


def main():
    generate_bgm()
    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{WIDTH}x{HEIGHT}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-i", VOICE_FILE,
        "-i", BGM_FILE,
        "-filter_complex", "[1:a]volume=1.0[v];[2:a]volume=0.22[b];[v][b]amix=inputs=2:duration=longest:normalize=0[aout]",
        "-map", "0:v",
        "-map", "[aout]",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "18",
        "-preset", "fast",
        "-c:a", "aac",
        "-b:a", "192k",
        "-t", str(DURATION),
        OUTPUT_FILE,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    for i in range(TOTAL_FRAMES):
        proc.stdin.write(render_frame(i))
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg failed with code {ret}")
    print(f"Rendered {OUTPUT_FILE} ({TOTAL_FRAMES} frames, {DURATION}s)")


if __name__ == "__main__":
    main()
