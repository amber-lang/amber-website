import { programs } from "@/components/atoms/AmberSyntax/examples";

// Only swap tokens that can occupy the same position in these examples.
// Parentheses let a return expression double as an argument to echo.
const alternatives: Record<string, string[]> = {
    return: ["echo"],
    let: ["const"],
    continue: ["break"],
    '"Hello, {name}!"': ['"Howdy, {name}!"', '"Hey, {name}!"', '"Hola, {name}!"', '"Ahoy, {name}!"'],
    '"Hi, {name}!"': ['"Hi, {name}."', '"Yo, {name}!"', '"Hey {name}!"', '"Bye, {name}!"'],
    '"Missing name"': ['"Invalid name"', '"Empty name"', '"Blank name"', '"Unknown name"'],
    '"src/{name}.ab"': ['"lib/{name}.ab"', '"bin/{name}.ab"', '"app/{name}.ab"', '"cli/{name}.ab"'],
    '"main"': ['"core"', '"init"', '"base"', '"boot"'],
    '"test"': ['"demo"', '"util"', '"spec"', '"misc"'],
    '"amber"': ['"shell"', '"hello"', '"world"', '"posix"'],
    '"bash"': ['"zsh"', '"ksh"', '"main"', '"test"'],
    "2": ["3", "4", "5", "6"],
    "8": ["5", "7", "3", "13"],
    "21": ["34", "55", "89", "13"],
    "*": ["+", "-", "/"],
};

// On import lines a name can turn into another function from the same std
// module. The choices never overlap, so a line cannot import a name twice.
const imports: Record<string, string[]> = {
    file_exists: ["dir_exists", "file_glob", "dir_create"],
    file_read: ["file_write", "file_append", "file_chmod"],
    env_var_get: ["env_var_set", "env_var_test", "env_file_load", "is_command"],
    date_now: ["date_add", "date_sub"],
    date_format_posix: ["date_from_posix"],
    array_contains: ["array_find", "array_first", "array_last", "array_filled"],
    split: ["split_lines", "slice", "replace"],
    trim: ["trim_left", "trim_right", "reversed"],
    join: ["starts_with", "ends_with", "char_at"],
    uppercase: ["lowercase", "capitalized", "count_words"],
    parse_int: ["parse_num", "match_regex", "text_contains"],
};

// Every source line is a phrase that is shown or hidden as a whole, so the
// words that remain around the opening still read as real amber code.
const lines = programs.join("\n").replace(/return (.+)/g, "return ($1)")
    .split("\n").map(line => line.trim()).filter(Boolean);
const tokens = lines.flatMap((text, phrase) => {
    const words = Array.from(text.matchAll(/("[^"]*"|\w+|\S)( ?)/g));
    const swaps = text.startsWith("import ") ? imports : alternatives;
    return words.map(([, word, space], i) => {
        const choices = [word, ...(swaps[word] ?? [])];
        const width = Math.max(...choices.map(choice => choice.length));
        // Lines are joined by a single space.
        const gap = i === words.length - 1 ? 1 : space.length;
        return { choices, width, advance: width + gap, phrase };
    });
});

type Slot = { x: number; y: number; token: typeof tokens[number]; index: number; density: number };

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
    // Hidden elements (e.g. the installer on phones) report an empty box at
    // the page origin, which would stretch the opening to the corner.
    return rects.filter(rect => rect.width > 0 && rect.height > 0);
}

// One rectangle around all content, padded by a few cells and lines.
function opening(rects: DOMRect[], line: number, cell: number) {
    return {
        left: Math.min(...rects.map(rect => rect.left)) - 4 * cell,
        right: Math.max(...rects.map(rect => rect.right)) + 4 * cell,
        top: Math.min(...rects.map(rect => rect.top)) - line,
        bottom: Math.max(...rects.map(rect => rect.bottom)) + line,
    };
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
    let layoutRaf = 0;
    let disposed = false;
    let lastSignature = "";
    let cell = 0;
    let line = 0;

    // Behind the content the code is a faint 4% texture; away from it the
    // opacity rises to the flickering 10-24% of the open field.
    const paint = ({ x, y, token, index, density }: Slot) => {
        ctx.globalAlpha = 0.04 + (0.06 + 0.14 * Math.random()) * density;
        ctx.fillText(token.choices[index], x, y + line / 2);
    };

    const layout = () => {
        const bounds = canvas.getBoundingClientRect();
        if (bounds.width <= 0 || bounds.height <= 0) return;
        const code = snippet.getBoundingClientRect();
        const font = getComputedStyle(snippet);
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        const signature = `${Math.round(bounds.width)}x${Math.round(bounds.height)}:${Math.round(code.left - bounds.left)},${Math.round(code.top - bounds.top)},${Math.round(code.width)}x${Math.round(code.height)}:${font.fontSize}:${font.fontFamily}:${ratio}`;
        if (signature === lastSignature) return;
        lastSignature = signature;

        canvas.width = Math.round(bounds.width * ratio);
        canvas.height = Math.round(bounds.height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#d1ceca";
        cell = ctx.measureText("0").width;
        line = parseFloat(font.lineHeight);
        if (!cell || !line) return;
        animated.length = 0;

        const left = code.left - bounds.left;
        const top = code.top - bounds.top;
        const hole = opening(contentRects(copy, snippet), line, cell);
        const first = -Math.floor(left / cell);
        const end = Math.floor((bounds.width - left) / cell);
        const firstRow = -Math.floor(top / line);
        // The same fade width on both sides (and on top and bottom), so
        // the opening thins out evenly instead of following each margin.
        const fadeX = Math.max(cell, Math.min(hole.left - bounds.left, bounds.right - hole.right));
        const fadeY = Math.max(line, Math.min(hole.top - bounds.top, bounds.bottom - hole.bottom));
        for (let row = firstRow; top + (row + 1) * line <= bounds.height; row++) {
            const y = top + row * line;
            const middle = bounds.top + y + line / 2;
            const dy = Math.max(hole.top - middle, middle - hole.bottom, 0) / fadeY;
            // Lay the row out first, grouped into phrases.
            const phrases: { col: number; token: typeof tokens[number]; density: number }[][] = [];
            let index = (row - firstRow) * 17;
            let col = first;
            while (true) {
                const token = tokens[index++ % tokens.length];
                if (col + token.width > end) break;
                const start = bounds.left + left + col * cell;
                const stop = start + token.width * cell;
                const dx = Math.max(hole.left - stop, start - hole.right, 0) / fadeX;
                // Rises quickly away from the hole, then levels off towards solid.
                const density = Math.min(1, Math.sqrt(Math.max(dx, dy) * 1.1));
                const last = phrases.at(-1);
                const item = { col, token, density };
                if (last && last[0].token.phrase === token.phrase) last.push(item);
                else phrases.push([item]);
                col += token.advance;
            }

            // Every phrase is drawn; a whole phrase shares one opacity so it
            // fades as a unit towards the content instead of word by word.
            for (const phrase of phrases) {
                const density = Math.min(...phrase.map(item => item.density));
                for (const { col, token } of phrase) {
                    const slot = { x: left + col * cell, y, token, index: 0, density };
                    paint(slot);
                    if (token.choices.length > 1) animated.push(slot);
                }
            }
        }
    };

    const scheduleLayout = () => {
        if (layoutRaf) return;
        layoutRaf = requestAnimationFrame(() => {
            layoutRaf = 0;
            if (!disposed) layout();
        });
    };

    const update = () => {
        window.clearInterval(timer);
        if (!visible || reduced.matches || document.hidden) return;
        timer = window.setInterval(() => {
            if (!animated.length) return;
            // Far from the content a word turns over about ten times as often as
            // it used to; towards the content it slows to a near standstill.
            for (let i = 0; i < animated.length * 0.4; i++) {
                const slot = animated[Math.floor(Math.random() * animated.length)];
                if (Math.random() > slot.density ** 2) continue;
                const { choices, width } = slot.token;
                slot.index = (slot.index + 1) % choices.length;
                ctx.clearRect(slot.x, slot.y, width * cell, line);
                paint(slot);
            }
        }, 220);
    };

    const size = new ResizeObserver(scheduleLayout);
    size.observe(canvas);
    size.observe(snippet);
    size.observe(copy);
    document.fonts?.ready.then(() => {
        if (disposed) return;
        lastSignature = "";
        scheduleLayout();
    });
    const viewport = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
    });
    viewport.observe(canvas);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
        disposed = true;
        cancelAnimationFrame(layoutRaf);
        window.clearInterval(timer);
        viewport.disconnect();
        size.disconnect();
        document.removeEventListener("visibilitychange", update);
        reduced.removeEventListener("change", update);
    };
}
