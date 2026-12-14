import { source } from "@/components/atoms/AmberSyntax/examples";

const characters = source.replace(/\s/g, "");

// Keep the decorative grid aligned to the real, selectable program even
// when the web font arrives or the layout switches to a single column.
export function codeField(canvas: HTMLCanvasElement, snippet: HTMLPreElement) {
    const ctx = canvas.getContext("2d");
    const copy = canvas.parentElement?.querySelector<HTMLElement>("[data-hero-copy]");
    if (!ctx || !copy) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cells: { x: number; y: number; alpha: number; char: string }[] = [];
    let visible = false;
    let timer: number | undefined;
    let cell = 0;
    let line = 0;

    function paint(context: CanvasRenderingContext2D, index: number, char: string) {
        const { x, y, alpha } = cells[index];
        context.clearRect(x, y, cell, line);
        context.globalAlpha = alpha;
        context.fillText(char, x, y + line / 2);
    }

    const layout = () => {
        const bounds = canvas.getBoundingClientRect();
        const code = snippet.getBoundingClientRect();
        const text = copy.getBoundingClientRect();
        const font = getComputedStyle(snippet);
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(bounds.width * ratio);
        canvas.height = Math.round(bounds.height * ratio);
        ctx.scale(ratio, ratio);
        ctx.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#d1ceca";
        cell = ctx.measureText("0").width;
        line = parseFloat(font.lineHeight);
        cells.length = 0;

        const left = code.left - bounds.left;
        const top = code.top - bounds.top;
        for (let row = -Math.ceil(top / line); top + row * line < bounds.height; row++) {
            const y = top + row * line;
            for (let col = -Math.ceil(left / cell); left + col * cell < bounds.width; col++) {
                const x = left + col * cell;
                const cx = bounds.left + x + cell / 2;
                const cy = bounds.top + y + line / 2;
                const space = Math.hypot(
                    Math.max(0, text.left - cx, cx - text.right),
                    Math.max(0, text.top - cy, cy - text.bottom),
                );
                const gap = Math.max(code.left - cx, cx - code.right, code.top - cy, cy - code.bottom);
                if (space < 12 || gap < cell) continue;
                const fade = Math.min(1, (space - 12) / 72, gap / (cell * 4));
                const alpha = (0.11 + 0.16 * Math.random()) * fade;
                const char = source[((row * 67 + col) % source.length + source.length) % source.length];
                cells.push({ x, y, alpha, char });
                paint(ctx, cells.length - 1, char);
            }
        }
    };

    const update = () => {
        window.clearInterval(timer);
        if (!visible || reduced.matches || document.hidden) return;
        timer = window.setInterval(() => {
            for (let i = 0; i < cells.length * 0.045; i++) {
                const index = Math.floor(Math.random() * cells.length);
                const random = characters[Math.floor(Math.random() * characters.length)];
                paint(ctx, index, Math.random() < 0.5 ? random : cells[index].char);
            }
        }, 130);
    };

    const size = new ResizeObserver(layout);
    size.observe(canvas);
    size.observe(snippet);
    size.observe(copy);
    const viewport = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
    });
    viewport.observe(canvas);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
        window.clearInterval(timer);
        viewport.disconnect();
        size.disconnect();
        document.removeEventListener("visibilitychange", update);
        reduced.removeEventListener("change", update);
    };
}
