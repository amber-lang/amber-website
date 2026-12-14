import { source } from "@/components/atoms/AmberSyntax/examples";

// Coordinates of the upper part of public/amber-logo.svg, including the glint.
const halfFace = 479;
const depth = halfFace;
const shoulder = 570;
const shine = "M457 461a32 32 0 0 0 22-30V167a19 19 0 0 0-34-13L125 530a19 19 0 0 0 20 31Z";
const pitch = -0.14;
const sinPitch = Math.sin(pitch);
const cosPitch = Math.cos(pitch);

// Sample the projected faces on a fixed character grid. Only glyphs are
// painted, so even the brightest edges have transparent space between letters.
export function crystalRenderer(ctx: CanvasRenderingContext2D) {
    const glint = new Path2D(shine);
    const { width, height } = ctx.canvas;
    ctx.font = "bold 26px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cell = ctx.measureText("0").width;
    // Fit the square's diagonal, including the outermost glyphs, during rotation.
    const radius = Math.hypot(depth, halfFace);
    const scale = (width - cell) / (2 * radius);
    const step = cell / scale;
    const cols = Math.floor(radius / step);
    // Continuous lighting keeps whole faces from flashing between colors.
    const palette = Array.from({ length: 161 }, (_, i) => {
        const t = i / 20;
        const hue = 11 + 3.75 * t;
        const saturation = 48 + 14 * Math.sin(Math.PI * t / 8);
        const lightness = 27 + 4.5 * t + 4 * Math.max(0, t - 5);
        return `hsl(${hue} ${saturation}% ${lightness}%)`;
    });

    return (angle: number) => {
        ctx.clearRect(0, 0, width, height);
        // The four faces meet directly and taper to a common tip.
        for (let side = 0; side < 4; side++) {
            const yaw = angle + side * Math.PI / 2;
            const sin = Math.sin(yaw);
            const cos = Math.cos(yaw);

            for (const crown of [true, false]) {
                const slope = crown ? depth / shoulder : 0;
                const z = crown ? 0 : depth;
                const facing = cos * cosPitch - slope * sinPitch;
                if (facing <= 0) continue;
                const light = (cos * 0.68 - sin * 0.78 + slope * 0.12) / Math.hypot(1, slope);
                const tone = 1.1 + 3.4 * light;
                const reflection = Math.max(0, cos) ** 3;

                for (let row = 0; row * 28 < height; row++) {
                    const screenY = row * 28 + 14;
                    const y = screenY / scale;
                    // The tip travels less than the wide base during a turn.
                    const travel = angle * depth * Math.min(y / shoulder, 1);
                    // Glyphs glide between grid cells instead of jumping a
                    // whole character; the text shifts once a glyph has moved
                    // a full cell, keeping the stream continuous.
                    const shift = travel / step;
                    const whole = Math.floor(shift);
                    const offset = shift - whole;
                    // Wrap into range so the stream never runs out after many turns.
                    const start = ((row * 47 - whole) % source.length + source.length) % source.length;
                    for (let col = -cols - 1; col <= cols; col++) {
                        const x = (col + offset) * step;
                        // Inverse of the face's orthographic projection after yaw and pitch.
                        const v = (cos * y - sin * sinPitch * x + z * sinPitch) / facing;
                        if (v < 0 || (v < shoulder) !== crown) continue;
                        const u = (x * (cosPitch - cos * sinPitch * slope) - sin * (slope * y + z * cosPitch)) / facing;
                        const edge = halfFace * (crown ? v / shoulder : 1) - Math.abs(u);
                        if (edge < 0) continue;

                        const lit = crown && ctx.isPointInPath(glint, u + halfFace, v);
                        const rim = edge < step || Math.abs(v - shoulder) < 14 / scale;
                        const shade = tone + (rim ? 1 : 0) + (lit ? 2 + 3 * reflection : 0);
                        ctx.fillStyle = palette[Math.round(Math.max(0, Math.min(8, shade)) * 20)];
                        const char = source[(start + col + 2 * source.length) % source.length];
                        ctx.fillText(rim && char === " " ? "." : char, width / 2 + (col + offset) * cell, screenY);
                    }
                }
            }
        }
    };
}
