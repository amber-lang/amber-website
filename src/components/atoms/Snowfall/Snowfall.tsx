"use client";

import { useEffect, useRef } from "react";
import styles from "./Snowfall.module.css";

type Flake = { x: number; y: number; bucket: number; speed: number; drift: number; phase: number; alpha: number };
type Sprite = { canvas: HTMLCanvasElement; half: number; drawSize: number };

const SIZES = [9.5, 11.5, 13.5, 15.5, 18];

function buildSprites(font: string, dpr: number): Sprite[] {
    return SIZES.map((size) => {
        const drawSize = Math.ceil(size * 1.6);
        const off = document.createElement("canvas");
        off.width = Math.ceil(drawSize * dpr);
        off.height = Math.ceil(drawSize * dpr);
        const c = off.getContext("2d");
        if (c) {
            c.scale(dpr, dpr);
            c.fillStyle = "#e5dad1";
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.font = `${size}px ${font}`;
            c.fillText("*", drawSize / 2, drawSize / 2);
        }
        return { canvas: off, half: drawSize / 2, drawSize };
    });
}

// Seasonal ASCII snow: `*` characters drifting down over the top of the page.
export default function Snowfall() {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const element = canvas.current;
        const context = element?.getContext("2d");
        if (!element || !context) return;
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");

        const font = getComputedStyle(element).getPropertyValue("--font").trim() || "monospace";
        let dpr = Math.min(devicePixelRatio || 1, 1.5);
        let sprites = buildSprites(font, dpr);
        let width = 0;
        let height = 0;
        let flakes: Flake[] = [];
        let resizeRaf = 0;
        let visible = false;
        let disposed = false;

        const spawn = (y?: number): Flake => {
            const depth = Math.random();
            return {
                x: Math.random() * width,
                y: y ?? -20,
                bucket: Math.min(SIZES.length - 1, Math.floor(depth * SIZES.length)),
                speed: 18 + depth * 42,
                drift: 6 + Math.random() * 14,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.25 + depth * 0.45,
            };
        };

        const resize = () => {
            // Snow stops where the "Supported by" section begins.
            const limit = document.querySelector("[data-snow-limit]");
            const nextHeight = limit ? Math.round(limit.getBoundingClientRect().top + scrollY) : window.innerHeight;
            const nextWidth = document.documentElement.clientWidth;
            const nextDpr = Math.min(devicePixelRatio || 1, 1.5);
            if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;

            width = nextWidth;
            height = nextHeight;
            if (nextDpr !== dpr) {
                dpr = nextDpr;
                sprites = buildSprites(font, dpr);
            }
            element.style.height = `${height}px`;
            element.width = Math.round(width * dpr);
            element.height = Math.round(height * dpr);
            context.setTransform(dpr, 0, 0, dpr, 0, 0);

            // Fewer flakes on small screens so the content stays readable.
            const count = Math.round(Math.min(90, (width * height) / 14000));
            flakes = flakes.slice(0, count);
            while (flakes.length < count) flakes.push(spawn(Math.random() * height));
        };

        const scheduleResize = () => {
            if (resizeRaf) return;
            resizeRaf = requestAnimationFrame(() => {
                resizeRaf = 0;
                if (!disposed) resize();
            });
        };

        resize();
        document.fonts?.ready.then(() => {
            if (disposed) return;
            sprites = buildSprites(font, dpr);
            scheduleResize();
        });

        // Observe only the hero section above the snow limit, not the entire page.
        const layout = new ResizeObserver(scheduleResize);
        const limit = document.querySelector("[data-snow-limit]");
        const hero = limit?.previousElementSibling ?? document.querySelector("section");
        if (hero) layout.observe(hero);
        window.addEventListener("resize", scheduleResize, { passive: true });

        let frame = 0;
        let last = performance.now();

        const draw = (now: number) => {
            const delta = Math.min((now - last) / 1000, 0.1);
            last = now;
            context.clearRect(0, 0, width, height);
            const fadeStart = height * 0.7;
            const fadeInv = height > 0 ? 1 / (height * 0.3) : 0;

            for (let i = 0; i < flakes.length; i++) {
                const flake = flakes[i];
                flake.y += flake.speed * delta;
                flake.phase += delta * 0.8;
                if (flake.y > height + 20) {
                    flakes[i] = spawn();
                    continue;
                }
                const fade = flake.y > fadeStart ? Math.max(0, 1 - (flake.y - fadeStart) * fadeInv) : 1;
                if (fade <= 0.01) continue;
                const sprite = sprites[flake.bucket];
                context.globalAlpha = flake.alpha * fade;
                context.drawImage(
                    sprite.canvas,
                    flake.x + Math.sin(flake.phase) * flake.drift - sprite.half,
                    flake.y - sprite.half,
                    sprite.drawSize,
                    sprite.drawSize,
                );
            }
            frame = requestAnimationFrame(draw);
        };

        // Also stops, and clears the flakes, when reduced motion is turned on
        // while the snow is falling.
        const update = () => {
            cancelAnimationFrame(frame);
            if (reduced.matches) context.clearRect(0, 0, width, height);
            if (!visible || document.hidden || reduced.matches) return;
            last = performance.now();
            frame = requestAnimationFrame(draw);
        };

        // Stop animating once the snow has been scrolled out of view or tab is hidden.
        const visibility = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
        });
        visibility.observe(element);
        document.addEventListener("visibilitychange", update);
        reduced.addEventListener("change", update);

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            cancelAnimationFrame(resizeRaf);
            visibility.disconnect();
            layout.disconnect();
            window.removeEventListener("resize", scheduleResize);
            document.removeEventListener("visibilitychange", update);
            reduced.removeEventListener("change", update);
        };
    }, []);

    return <canvas className={styles.snow} ref={canvas} aria-hidden="true" />;
}
