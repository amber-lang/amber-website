import { programs } from "@/components/atoms/AmberSyntax/examples";

// Only swap tokens that can occupy the same position in these examples.
// Parentheses let a return expression double as an argument to echo.
const alternatives: Record<string, string[]> = {
    return: ["echo"],
    let: ["const"],
    continue: ["break"],
    '"Hello, {name}!"': ['"Howdy, {name}!"'],
    '"Hi, {name}!"': ['"Hi, {name}."'],
    '"Missing name"': ['"Invalid name"'],
    '"src/{name}.ab"': ['"lib/{name}.ab"'],
    '"main"': ['"core"', '"init"'],
    '"test"': ['"demo"', '"util"'],
    '"amber"': ['"shell"', '"hello"'],
    '"bash"': ['"main"', '"test"'],
    "2": ["3", "4"],
    "8": ["5", "7"],
    "21": ["34", "55"],
    "*": ["+", "-"],
};

const stream = programs.join("\n").replace(/return (.+)/g, "return ($1)").replace(/\s+/g, " ") + " ";
const tokens = Array.from(stream.matchAll(/("[^"]*"|\w+|\S)( ?)/g), ([, word, space]) => {
    const choices = [word, ...(alternatives[word] ?? [])];
    const width = Math.max(...choices.map(choice => choice.length));
    return { choices, width, advance: width + space.length };
});

type Slot = { x: number; y: number; token: typeof tokens[number]; index: number };

// Measure the rendered lines, including wrapped headings and the seasonal hat.
function contentRects(copy: HTMLElement, snippet: HTMLPreElement) {
    const range = document.createRange();
    const rects = [...copy.children, snippet].flatMap(element => {
        if (!element.matches("h1, p, pre")) return [element.getBoundingClientRect()];
        range.selectNodeContents(element);
        return [...range.getClientRects()].filter(rect => rect.width > 0);
    });
    const button = snippet.parentElement?.querySelector("button");
    if (button) rects.push(button.getBoundingClientRect());
    return rects;
}

// Take a single span across both columns. Nearby lines round the outline
// above and below each element, without painting a mask over the code.
function opening(rects: DOMRect[], y: number, line: number, cell: number) {
    let left = Infinity;
    let right = -Infinity;
    for (const rect of rects) {
        const distance = Math.max(0, rect.top - y, y - rect.bottom) / line;
        const inset = cell * (12 * Math.max(0, distance - 0.7) ** 2 - 2);
        left = Math.min(left, rect.left + inset);
        right = Math.max(right, rect.right - inset);
    }
    return { left, right };
}

// Keep the decorative grid aligned to the real, selectable program even
// when the web font arrives or the layout switches to a single column.
export function codeField(canvas: HTMLCanvasElement, snippet: HTMLPreElement) {
    const ctx = canvas.getContext("2d");
    const copy = canvas.parentElement?.querySelector<HTMLElement>("[data-hero-copy]");
    if (!ctx || !copy) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animated: Slot[] = [];
    let visible = false;
    let timer: number | undefined;
    let cell = 0;
    let line = 0;

    const paint = ({ x, y, token, index }: Slot) => {
        ctx.globalAlpha = 0.1 + 0.14 * Math.random();
        ctx.fillText(token.choices[index], x, y + line / 2);
    };

    const layout = () => {
        const bounds = canvas.getBoundingClientRect();
        const code = snippet.getBoundingClientRect();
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
        animated.length = 0;

        const left = code.left - bounds.left;
        const top = code.top - bounds.top;
        const rects = contentRects(copy, snippet);
        const first = -Math.floor(left / cell);
        const end = Math.floor((bounds.width - left) / cell);
        const firstRow = -Math.floor(top / line);
        for (let row = firstRow; top + (row + 1) * line <= bounds.height; row++) {
            const y = top + row * line;
            const gap = opening(rects, bounds.top + y + line / 2, line, cell);
            const from = Math.floor((gap.left - code.left) / cell);
            const to = Math.ceil((gap.right - code.left) / cell);
            let cursor = (row - firstRow) * 17;
            let col = first;
            while (col < end) {
                const token = tokens[cursor++ % tokens.length];
                if (from < to && col < to && col + token.width > from) col = to;
                if (col + token.width > end) break;
                const slot = { x: left + col * cell, y, token, index: 0 };
                paint(slot);
                if (token.choices.length > 1) animated.push(slot);
                col += token.advance;
            }
        }
    };

    const update = () => {
        window.clearInterval(timer);
        if (!visible || reduced.matches || document.hidden) return;
        timer = window.setInterval(() => {
            for (let i = 0; i < animated.length * 0.04; i++) {
                const slot = animated[Math.floor(Math.random() * animated.length)];
                const { choices, width } = slot.token;
                slot.index = (slot.index + 1) % choices.length;
                ctx.clearRect(slot.x, slot.y, width * cell, line);
                paint(slot);
            }
        }, 220);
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
