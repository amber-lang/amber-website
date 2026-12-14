"use client";

import { useEffect, useRef } from "react";
import { crystalRenderer } from "./crystal";
import styles from "./Footer.module.css";

export default function AmberCrystal() {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const element = canvas.current;
        const ctx = element?.getContext("2d");
        if (!element || !ctx) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        let draw: ReturnType<typeof crystalRenderer> | undefined;
        let frame = 0;
        let last = 0;
        let angle = -0.18;
        let visible = false;

        function animate(now: number) {
            if (now - last >= 1000 / 30) {
                if (last) angle += Math.min(80, now - last) * Math.PI / 28000;
                last = now;
                draw?.(angle);
            }
            frame = requestAnimationFrame(animate);
        }

        const update = () => {
            cancelAnimationFrame(frame);
            if (!visible || document.hidden) return;
            draw ??= crystalRenderer(ctx);
            draw(reduced.matches ? -0.18 : angle);
            last = 0;
            if (!reduced.matches) frame = requestAnimationFrame(animate);
        };

        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
        });
        observer.observe(element);
        reduced.addEventListener("change", update);
        document.addEventListener("visibilitychange", update);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            reduced.removeEventListener("change", update);
            document.removeEventListener("visibilitychange", update);
        };
    }, []);

    return <canvas aria-hidden="true" ref={canvas} width={1280} height={952} className={styles.crystal} />;
}
