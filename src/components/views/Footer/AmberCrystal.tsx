"use client";

import { useEffect, useRef } from "react";
import styles from "./Footer.module.css";

const ASPECT = 952 / 1280;

export default function AmberCrystal() {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const element = canvas.current;
        const ctx = element?.getContext("2d");
        if (!element || !ctx) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        let draw: ((angle: number) => void) | undefined;
        let loading = false;
        let disposed = false;
        let frame = 0;
        let last = 0;
        let angle = -0.18;
        let visible = false;

        function sizeCanvas() {
            if (!element) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const targetW = Math.min(1280, Math.max(480, Math.round((element.clientWidth || 624) * dpr)));
            const targetH = Math.round(targetW * ASPECT);
            if (element.width !== targetW || element.height !== targetH) {
                element.width = targetW;
                element.height = targetH;
            }
        }

        function animate(now: number) {
            if (now - last >= 1000 / 30) {
                if (last) angle += (Math.min(80, now - last) * Math.PI) / 28000;
                last = now;
                draw?.(angle);
            }
            frame = requestAnimationFrame(animate);
        }

        const startRender = () => {
            cancelAnimationFrame(frame);
            if (!visible || document.hidden || !draw) return;
            draw(reduced.matches ? -0.18 : angle);
            last = 0;
            if (!reduced.matches) frame = requestAnimationFrame(animate);
        };

        const update = () => {
            cancelAnimationFrame(frame);
            if (!visible || document.hidden) return;
            if (draw) {
                startRender();
                return;
            }
            if (loading) return;
            loading = true;
            import("./crystal").then(({ crystalRenderer }) => {
                if (disposed) return;
                sizeCanvas();
                draw = crystalRenderer(ctx);
                startRender();
            });
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                visible = entry.isIntersecting;
                update();
            },
            { rootMargin: "200px 0px" },
        );
        observer.observe(element);
        reduced.addEventListener("change", update);
        document.addEventListener("visibilitychange", update);
        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            observer.disconnect();
            reduced.removeEventListener("change", update);
            document.removeEventListener("visibilitychange", update);
        };
    }, []);

    return <canvas aria-hidden="true" ref={canvas} width={1280} height={952} className={styles.crystal} />;
}
