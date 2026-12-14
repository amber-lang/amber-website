"use client";

import { useEffect, useRef } from "react";
import styles from "./Snowfall.module.css";

type Flake = { x: number; y: number; size: number; speed: number; drift: number; phase: number; alpha: number };

// Seasonal ASCII snow: `*` characters drifting down over the top of the page.
export default function Snowfall() {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const element = canvas.current;
        const context = element?.getContext("2d");
        if (!element || !context) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const font = getComputedStyle(element).getPropertyValue("--font").trim() || "monospace";
        let width = 0;
        let height = 0;
        let flakes: Flake[] = [];

        const spawn = (y?: number): Flake => {
            const depth = Math.random();
            return {
                x: Math.random() * width,
                y: y ?? -20,
                size: 9 + depth * 9,
                speed: 18 + depth * 42,
                drift: 6 + Math.random() * 14,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.25 + depth * 0.45,
            };
        };

        const resize = () => {
            // Snow stops where the "Supported by" section begins.
            const limit = document.querySelector("[data-snow-limit]");
            element.style.height = limit ? `${limit.getBoundingClientRect().top + scrollY}px` : "";
            const ratio = Math.min(devicePixelRatio || 1, 2);
            width = element.clientWidth;
            height = element.clientHeight;
            element.width = width * ratio;
            element.height = height * ratio;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            // Fewer flakes on small screens so the content stays readable.
            const count = Math.round(Math.min(90, width * height / 14000));
            flakes = flakes.slice(0, count);
            while (flakes.length < count) flakes.push(spawn(Math.random() * height));
        };
        resize();
        // The hero can change height after load (fonts, wrapping), so follow
        // the page layout as well as the window size.
        const layout = new ResizeObserver(resize);
        layout.observe(document.querySelector("main") ?? document.body);

        let frame = 0;
        let last = performance.now();
        // Stop animating once the snow has been scrolled out of view.
        const visibility = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry.isIntersecting) {
                last = performance.now();
                frame = requestAnimationFrame(draw);
            }
        });
        const draw = (now: number) => {
            const delta = Math.min((now - last) / 1000, 0.1);
            last = now;
            context.clearRect(0, 0, width, height);
            context.fillStyle = "#e5dad1";
            context.textAlign = "center";
            context.textBaseline = "middle";
            for (let i = 0; i < flakes.length; i++) {
                const flake = flakes[i];
                flake.y += flake.speed * delta;
                flake.phase += delta * 0.8;
                if (flake.y > height + 20) flakes[i] = spawn();
                context.globalAlpha = flake.alpha;
                context.font = `${flake.size}px ${font}`;
                context.fillText("*", flake.x + Math.sin(flake.phase) * flake.drift, flake.y);
            }
            frame = requestAnimationFrame(draw);
        };
        visibility.observe(element);

        return () => {
            cancelAnimationFrame(frame);
            visibility.disconnect();
            layout.disconnect();
        };
    }, []);

    return <canvas className={styles.snow} ref={canvas} aria-hidden="true" />;
}
