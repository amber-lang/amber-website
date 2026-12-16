import { source } from "@/components/atoms/AmberSyntax/examples";

// Coordinates of the upper part of public/amber-logo.svg, including the glint.
const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 952;
const halfFace = 479;
const depth = halfFace;
const shoulder = 570;
const shine = "M457 461a32 32 0 0 0 22-30V167a19 19 0 0 0-34-13L125 530a19 19 0 0 0 20 31Z";
const pitch = -0.14;
const sinPitch = Math.sin(pitch);
const cosPitch = Math.cos(pitch);

// Tight bounding box of the glint SVG path in (u + halfFace, v) space,
// pre-rasterized at 1:2 scale for O(1) hit-tests instead of per-cell isPointInPath.
const GLINT_X0 = 116;
const GLINT_Y0 = 140;
const GLINT_W = 370;
const GLINT_H = 430;
const GLINT_STEP = 2;
const GLINT_COLS = Math.ceil(GLINT_W / GLINT_STEP);
const GLINT_ROWS = Math.ceil(GLINT_H / GLINT_STEP);

function buildGlintMask(): Uint8Array {
    const mask = new Uint8Array(GLINT_COLS * GLINT_ROWS);
    const off = document.createElement("canvas");
    off.width = GLINT_COLS;
    off.height = GLINT_ROWS;
    const c = off.getContext("2d");
    if (!c) return mask;
    c.scale(1 / GLINT_STEP, 1 / GLINT_STEP);
    c.translate(-GLINT_X0, -GLINT_Y0);
    c.fillStyle = "#fff";
    c.fill(new Path2D(shine));
    const data = c.getImageData(0, 0, GLINT_COLS, GLINT_ROWS).data;
    for (let i = 0; i < mask.length; i++) {
        mask[i] = data[i * 4 + 3] > 127 ? 1 : 0;
    }
    return mask;
}

// Matches the previous CSS linear-gradient mask stops:
// 40% -> 1.0, 55% -> 0.75, 68% -> 0.4, 80% -> 0.15, 92% -> 0.0.
function rowAlpha(yFrac: number): number {
    if (yFrac <= 0.4) return 1;
    if (yFrac <= 0.55) return 1 - ((yFrac - 0.4) / 0.15) * 0.25;
    if (yFrac <= 0.68) return 0.75 - ((yFrac - 0.55) / 0.13) * 0.35;
    if (yFrac <= 0.8) return 0.4 - ((yFrac - 0.68) / 0.12) * 0.25;
    if (yFrac < 0.92) return 0.15 - ((yFrac - 0.8) / 0.12) * 0.15;
    return 0;
}

// Sample the projected faces on a fixed character grid. Only glyphs are
// painted, so even the brightest edges have transparent space between letters.
export function crystalRenderer(ctx: CanvasRenderingContext2D) {
    const glintMask = buildGlintMask();
    const width = LOGICAL_WIDTH;
    const height = LOGICAL_HEIGHT;
    const scaleX = ctx.canvas.width / width;
    const scaleY = ctx.canvas.height / height;

    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.font = "bold 26px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const cell = ctx.measureText("0").width;
    const halfCell = cell / 2;

    // Fit the square's diagonal, including the outermost glyphs, during rotation.
    const radius = Math.hypot(depth, halfFace);
    const scale = (width - cell) / (2 * radius);
    const step = cell / scale;
    const cols = Math.floor(radius / step);
    const rimVThreshold = 14 / scale;
    const sourceLen = source.length;
    const sourceDouble = 2 * sourceLen;

    // Continuous lighting keeps whole faces from flashing between colors.
    const palette = Array.from({ length: 161 }, (_, i) => {
        const t = i / 20;
        const hue = 11 + 3.75 * t;
        const saturation = 48 + 14 * Math.sin((Math.PI * t) / 8);
        const lightness = 27 + 4.5 * t + 4 * Math.max(0, t - 5);
        return `hsl(${hue} ${saturation}% ${lightness}%)`;
    });

    // Precompute visible rows and their bottom fade alpha (skip rows >= 92%).
    const rows: { row: number; screenY: number; y: number; alpha: number; depthFactor: number }[] = [];
    for (let row = 0; row * 28 < height; row++) {
        const screenY = row * 28 + 14;
        const alpha = rowAlpha(screenY / height);
        if (alpha <= 0.005) break;
        const y = screenY / scale;
        rows.push({ row, screenY, y, alpha, depthFactor: depth * Math.min(y / shoulder, 1) });
    }

    return (angle: number) => {
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, width, height);
        let lastPaletteIdx = -1;

        // The four faces meet directly and taper to a common tip.
        for (let side = 0; side < 4; side++) {
            const yaw = angle + (side * Math.PI) / 2;
            const sin = Math.sin(yaw);
            const cos = Math.cos(yaw);
            const reflection = Math.max(0, cos) ** 3;

            for (let pass = 0; pass < 2; pass++) {
                const crown = pass === 0;
                const slope = crown ? depth / shoulder : 0;
                const z = crown ? 0 : depth;
                const facing = cos * cosPitch - slope * sinPitch;
                if (facing <= 0) continue;
                const invFacing = 1 / facing;
                const light = (cos * 0.68 - sin * 0.78 + slope * 0.12) / Math.hypot(1, slope);
                const tone = 1.1 + 3.4 * light;
                const uXCoeff = cosPitch - cos * sinPitch * slope;
                const sinSinPitch = sin * sinPitch;
                const zSinPitch = z * sinPitch;
                const zCosPitch = z * cosPitch;

                for (let r = 0; r < rows.length; r++) {
                    const { row, screenY, y, alpha, depthFactor } = rows[r];
                    ctx.globalAlpha = alpha;

                    // The tip travels less than the wide base during a turn.
                    const shift = (angle * depthFactor) / step;
                    const whole = Math.floor(shift);
                    const offset = shift - whole;
                    const start = (((row * 47 - whole) % sourceLen) + sourceLen) % sourceLen;
                    const vBase = cos * y + zSinPitch;
                    const uYTerm = sin * (slope * y + zCosPitch);
                    const rowOffsetPx = width / 2 + offset * cell - halfCell;

                    let runText = "";
                    let runStartCol = 0;
                    let runPaletteIdx = -1;

                    const flush = () => {
                        if (!runText) return;
                        if (runPaletteIdx !== lastPaletteIdx) {
                            ctx.fillStyle = palette[runPaletteIdx];
                            lastPaletteIdx = runPaletteIdx;
                        }
                        ctx.fillText(runText, rowOffsetPx + runStartCol * cell, screenY);
                        runText = "";
                        runPaletteIdx = -1;
                    };

                    for (let col = -cols - 1; col <= cols; col++) {
                        const x = (col + offset) * step;
                        const v = (vBase - sinSinPitch * x) * invFacing;
                        if (v < 0 || (v < shoulder) !== crown) {
                            if (runText) flush();
                            continue;
                        }
                        const u = (x * uXCoeff - uYTerm) * invFacing;
                        const edge = halfFace * (crown ? v / shoulder : 1) - Math.abs(u);
                        if (edge < 0) {
                            if (runText) flush();
                            continue;
                        }

                        let lit = false;
                        if (crown) {
                            const gx = u + halfFace - GLINT_X0;
                            const gy = v - GLINT_Y0;
                            if (gx >= 0 && gx < GLINT_W && gy >= 0 && gy < GLINT_H) {
                                lit = glintMask[((gy / GLINT_STEP) | 0) * GLINT_COLS + ((gx / GLINT_STEP) | 0)] === 1;
                            }
                        }

                        const rim = edge < step || Math.abs(v - shoulder) < rimVThreshold;
                        const shade = tone + (rim ? 1 : 0) + (lit ? 2 + 3 * reflection : 0);
                        const paletteIdx = Math.round(Math.max(0, Math.min(8, shade)) * 20);
                        const char = source[(start + col + sourceDouble) % sourceLen];

                        if (runPaletteIdx === paletteIdx) {
                            runText += char;
                        } else {
                            if (runText) flush();
                            runPaletteIdx = paletteIdx;
                            runStartCol = col;
                            runText = char;
                        }
                    }
                    if (runText) flush();
                }
            }
        }
    };
}
