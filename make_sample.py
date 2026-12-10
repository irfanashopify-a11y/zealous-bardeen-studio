import math
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

WIDTH, HEIGHT = 1280, 720
FPS = 30
DURATION = 6.0
TOTAL_FRAMES = int(FPS * DURATION)
OUTPUT_FILE = "sample_motion.mp4"


def ease_out_expo(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 if t == 1.0 else 1.0 - math.pow(2.0, -10.0 * t)


def ease_in_out_cubic(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 4 * t * t * t if t < 0.5 else 1 - math.pow(-2 * t + 2, 3) / 2


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def get_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = (
        [
            "C:/Windows/Fonts/segoeuib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "C:/Windows/Fonts/calibrib.ttf",
        ]
        if bold
        else [
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
            "C:/Windows/Fonts/calibri.ttf",
        ]
    )
    for path in candidates:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


FONT_TITLE = get_font(74, bold=True)
FONT_SUB = get_font(26, bold=False)
FONT_PILL = get_font(24, bold=True)

# Precompute static dark gradient background
y_grad = np.linspace(0, 1, HEIGHT)[:, None]
x_grad = np.linspace(0, 1, WIDTH)[None, :]
bg_r = (10 + 14 * y_grad + 6 * x_grad).astype(np.uint8)
bg_g = (14 + 18 * y_grad + 8 * x_grad).astype(np.uint8)
bg_b = (28 + 28 * y_grad + 16 * x_grad).astype(np.uint8)
BASE_BG = np.dstack([bg_r, bg_g, bg_b])

# Deterministic floating particles
rng = np.random.default_rng(42)
PARTICLES = [
    {
        "x": rng.uniform(0, WIDTH),
        "y": rng.uniform(0, HEIGHT),
        "r": rng.uniform(2, 5),
        "speed_y": rng.uniform(-25, -10),
        "alpha": rng.integers(30, 110),
        "color": (56, 189, 248) if i % 2 == 0 else (168, 85, 247),
    }
    for i in range(28)
]


def draw_centered_text(draw: ImageDraw.ImageDraw, text: str, cx: float, cy: float, font, fill):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text((cx - tw / 2, cy - th / 2 - bbox[1] / 2), text, font=font, fill=fill)


def render_frame(frame_idx: int) -> bytes:
    t = frame_idx / FPS
    img = Image.fromarray(BASE_BG, mode="RGB").convert("RGBA")
    overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # 1. Floating background particles
    for p in PARTICLES:
        px = p["x"]
        py = (p["y"] + p["speed_y"] * t) % HEIGHT
        r = p["r"]
        c = p["color"] + (int(p["alpha"]),)
        draw.ellipse([px - r, py - r, px + r, py + r], fill=c)

    # 2. Expanding glowing ring (0.0s - 1.6s)
    ring_p = ease_out_expo((t - 0.1) / 1.2)
    ring_fade = 1.0 - ease_in_out_cubic((t - 1.2) / 0.6) if t > 1.2 else 1.0
    if ring_p > 0 and ring_fade > 0:
        radius = lerp(20, 260, ring_p)
        alpha = int(180 * ring_fade * (1.0 - 0.3 * ring_p))
        draw.ellipse(
            [WIDTH / 2 - radius, HEIGHT / 2 - radius, WIDTH / 2 + radius, HEIGHT / 2 + radius],
            outline=(56, 189, 248, alpha),
            width=4,
        )

    # 3. Main Title & Accent Bar (0.7s - 3.6s)
    title_in = ease_out_expo((t - 0.7) / 0.8)
    title_out = ease_in_out_cubic((t - 3.1) / 0.5) if t > 3.1 else 0.0
    title_alpha = int(255 * title_in * (1.0 - title_out))
    if title_alpha > 2:
        y_offset = lerp(45, 0, title_in) - lerp(0, 35, title_out)
        draw_centered_text(
            draw,
            "MOTION GRAPHICS",
            WIDTH / 2,
            HEIGHT / 2 - 36 + y_offset,
            FONT_TITLE,
            (248, 250, 252, title_alpha),
        )

        # Accent bar
        bar_w = lerp(0, 360, ease_out_expo((t - 0.95) / 0.7)) * (1.0 - title_out)
        if bar_w > 2:
            bx0 = WIDTH / 2 - bar_w / 2
            bx1 = WIDTH / 2 + bar_w / 2
            by = HEIGHT / 2 + 22 + y_offset
            draw.rounded_rectangle(
                [bx0, by, bx1, by + 6],
                radius=3,
                fill=(56, 189, 248, title_alpha),
            )

        # Subtitle
        sub_in = ease_out_expo((t - 1.15) / 0.7)
        sub_alpha = int(210 * sub_in * (1.0 - title_out))
        if sub_alpha > 2:
            draw_centered_text(
                draw,
                "CODE-DRIVEN ANIMATION  •  PYTHON + FFMPEG",
                WIDTH / 2,
                HEIGHT / 2 + 64 + y_offset,
                FONT_SUB,
                (148, 163, 184, sub_alpha),
            )

    # 4. Three Feature Pills (3.3s - 5.5s)
    pills = [
        ("TYPOGRAPHY", (56, 189, 248)),
        ("SHAPES & UI", (168, 85, 247)),
        ("SMOOTH EASING", (52, 211, 153)),
    ]
    pill_w, pill_h = 270, 68
    gap = 36
    total_w = len(pills) * pill_w + (len(pills) - 1) * gap
    start_x = (WIDTH - total_w) / 2

    for idx, (label, color) in enumerate(pills):
        delay = 3.35 + idx * 0.14
        p_in = ease_out_expo((t - delay) / 0.65)
        p_out = ease_in_out_cubic((t - 5.25) / 0.5) if t > 5.25 else 0.0
        alpha = int(255 * p_in * (1.0 - p_out))
        if alpha > 2:
            px = start_x + idx * (pill_w + gap)
            py = HEIGHT / 2 - pill_h / 2 + lerp(50, 0, p_in) - lerp(0, 30, p_out)
            draw.rounded_rectangle(
                [px, py, px + pill_w, py + pill_h],
                radius=16,
                fill=(22, 30, 48, int(alpha * 0.9)),
                outline=color + (alpha,),
                width=2,
            )
            draw_centered_text(
                draw,
                label,
                px + pill_w / 2,
                py + pill_h / 2,
                FONT_PILL,
                (241, 245, 249, alpha),
            )

    # Global fade-in / fade-out
    global_alpha = 1.0
    if t < 0.25:
        global_alpha = t / 0.25
    elif t > DURATION - 0.4:
        global_alpha = max(0.0, (DURATION - t) / 0.4)

    composed = Image.alpha_composite(img, overlay).convert("RGB")
    if global_alpha < 1.0:
        arr = (np.asarray(composed, dtype=np.float32) * global_alpha).astype(np.uint8)
        return arr.tobytes()
    return composed.tobytes()


def main():
    cmd = [
        "ffmpeg",
        "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{WIDTH}x{HEIGHT}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "18",
        "-preset", "fast",
        OUTPUT_FILE,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    for i in range(TOTAL_FRAMES):
        proc.stdin.write(render_frame(i))
    proc.stdin.close()
    stderr = proc.stderr.read().decode("utf-8", errors="replace")
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg failed ({ret}):\n{stderr}")
    print(f"Rendered {OUTPUT_FILE} ({TOTAL_FRAMES} frames, {DURATION}s)")


if __name__ == "__main__":
    main()
