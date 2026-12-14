import { source } from "@/components/atoms/AmberSyntax/examples";

// Coordinates of the upper part of public/amber-logo.svg, including the glint.
const radius = 479;
const shoulder = 570;
const shine = "M457 461a32 32 0 0 0 22-30V167a19 19 0 0 0-34-13L125 530a19 19 0 0 0 20 31Z";
const halfFace = 380;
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
    const cols = Math.ceil(Math.hypot(radius, halfFace) / cell);
    // Continuous lighting keeps whole faces from flashing between colors.
    const palette = Array.from({ length: 161 }, (_, i) => {
        const t = i / 20;
        const hue = 6 + 5.5 * t;
        const saturation = Math.min(100, 65 + 12 * t);
        const lightness = 31 + 6 * t + 5 * Math.max(0, t - 5);
        return `hsl(${hue} ${saturation}% ${lightness}%)`;
    });

    return (angle: number) => {
        ctx.clearRect(0, 0, width, height);
        // The four broad faces alternate with narrow bevels. At the top
        // each plane tapers to the common tip of the crystal.
        for (let side = 0; side < 8; side++) {
            const yaw = angle + side * Math.PI / 4;
            const sin = Math.sin(yaw);
            const cos = Math.cos(yaw);
            const bevel = side % 2 === 1;
            const half = bevel ? (radius - halfFace) / Math.SQRT2 : halfFace;
            const depth = bevel ? (radius + halfFace) / Math.SQRT2 : radius;

            for (const crown of [true, false]) {
                const slope = crown ? depth / shoulder : 0;
                const z = crown ? 0 : depth;
                const facing = cos * cosPitch - slope * sinPitch;
                if (facing <= 0) continue;
                const light = (cos * 0.68 - sin * 0.78 + slope * 0.12) / Math.hypot(1, slope);
                const tone = 1.1 + 3.4 * light + (bevel ? 1.8 : 0);
                const reflection = Math.max(0, cos) ** 3;

                for (let row = 0; row * 28 < height; row++) {
                    const y = row * 28 + 14;
                    // The tip travels less than the wide base during a turn.
                    const travel = angle * radius * Math.min(y / shoulder, 1);
                    const start = (row * 47 - Math.round(travel / cell)) % source.length;
                    for (let col = -cols; col <= cols; col++) {
                        const x = col * cell;
                        // Inverse of the face's orthographic projection after yaw and pitch.
                        const v = (cos * y - sin * sinPitch * x + z * sinPitch) / facing;
                        if (v < 0 || (v < shoulder) !== crown) continue;
                        const u = (x * (cosPitch - cos * sinPitch * slope) - sin * (slope * y + z * cosPitch)) / facing;
                        const edge = half * (crown ? v / shoulder : 1) - Math.abs(u);
                        if (edge < 0) continue;

                        const lit = crown && !bevel && ctx.isPointInPath(glint, u + radius, v);
                        const rim = edge < cell || Math.abs(v - shoulder) < 14;
                        const shade = tone + (rim ? 2 : 0) + (lit ? 2 + 3 * reflection : 0);
                        ctx.fillStyle = palette[Math.round(Math.max(0, Math.min(8, shade)) * 20)];
                        const char = source[(start + col + 2 * source.length) % source.length];
                        ctx.fillText(rim && char === " " ? "." : char, width / 2 + x, y);
                    }
                }
            }
        }
    };
}
