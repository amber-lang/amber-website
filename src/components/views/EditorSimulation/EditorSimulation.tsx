"use client";

import {
    Array as AmberArray,
    Builtin,
    Failed,
    FunctionCall,
    FunctionInit,
    Loop,
    Region,
    VariableGet,
    VariableInit,
} from "@/components/atoms/AmberSyntax/AmberSyntax";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import citiesMap from "./cities.json";
import styles from "./EditorSimulation.module.css";

function getNewCities() {
    const cities = [...citiesMap.cities];
    return Array.from({ length: 3 }, () => cities.splice(Math.floor(Math.random() * cities.length), 1)[0]);
}

async function getWeather(city: string) {
    try {
        const response = await fetch(`https://wttr.is/${encodeURIComponent(city)}?format=3&AT`, {
            signal: AbortSignal.timeout(10000),
        });
        if (!response.ok || !response.headers.get("content-type")?.includes("text/plain")) {
            throw new Error("Weather unavailable");
        }
        return (await response.text()).trim();
    } catch {
        return `No weather for ${city}`;
    }
}

type View = "editor" | "terminal" | "split";

function Dock({ view, onChange }: { view: View; onChange: (view: View) => void }) {
    const dock = useRef<HTMLDivElement>(null);
    const indicator = useRef<HTMLSpanElement>(null);

    // Slide one highlight between the buttons instead of switching each
    // button's background, and follow layout changes such as rotation.
    useLayoutEffect(() => {
        const element = dock.current;
        const highlight = indicator.current;
        if (!element || !highlight) return;
        const place = () => {
            const button = element.querySelector<HTMLElement>('button[aria-pressed="true"]');
            if (!button) return;
            highlight.style.setProperty("--x", `${button.offsetLeft}px`);
            highlight.style.setProperty("--y", `${button.offsetTop}px`);
            highlight.style.setProperty("--width", `${button.offsetWidth}px`);
            highlight.style.setProperty("--height", `${button.offsetHeight}px`);
            // Enable the slide only after the first placement, so it does
            // not fly in from the left edge on load.
            requestAnimationFrame(() => highlight.dataset.ready = "");
        };
        place();
        const size = new ResizeObserver(place);
        size.observe(element);
        return () => size.disconnect();
    }, [view]);

    return (
        <div className={styles.dock} role="group" aria-label="Demo windows" ref={dock}>
            <span className={styles.indicator} ref={indicator} aria-hidden="true" />
            <button type="button" aria-label="Editor" title="Editor" aria-pressed={view === "editor"} onClick={() => onChange("editor")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/amber-file.webp" alt="" width={46} height={46} loading="lazy" decoding="async" />
            </button>
            <button type="button" aria-label="Terminal" title="Terminal" aria-pressed={view === "terminal"} onClick={() => onChange("terminal")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/terminal.webp" alt="" width={46} height={46} loading="lazy" decoding="async" />
            </button>
            <button type="button" aria-label="Split view" title="Split view" aria-pressed={view === "split"} onClick={() => onChange("split")}>
                {/* Editor and terminal icons cut diagonally, editor on top. */}
                <span className={styles.split}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/icons/amber-file.webp" alt="" width={46} height={46} loading="lazy" decoding="async" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/icons/terminal.webp" alt="" width={46} height={46} loading="lazy" decoding="async" />
                </span>
            </button>
        </div>
    );
}

function WeatherScript({ cities, run, disabled }: { cities: string[]; run: () => void; disabled: boolean }) {
    return (
        <div className={styles.code}>
            <FunctionInit name="get_weather" args={[{ name: "cities", type: "[Text]" }]} returnType="Null">
                <Loop variable="city" iterable="cities">
                    <VariableInit name="url" isConst>
                        <Region text={['"https://wttr.is/', '?format=3&AT"']} inter={[<VariableGet name="city" key="city" />]} />
                    </VariableInit>
                    <VariableInit name="result" isConst>
                        <Region text={['$ curl -fsS "', '" $']} inter={[<VariableGet name="url" key="url" />]} />
                        <Failed>
                            <FunctionCall name="echo">
                                <Region text={['"No weather for ', '"']} inter={[<VariableGet name="city" key="city" />]} />
                            </FunctionCall>
                            <Builtin name="continue" />
                        </Failed>
                    </VariableInit>
                    <FunctionCall name="echo">
                        <VariableGet name="result" />
                    </FunctionCall>
                </Loop>
            </FunctionInit>
            <button className={styles.call} type="button" onClick={run} disabled={disabled} title="Run weather script">
                <FunctionCall name="get_weather">
                    <AmberArray>
                        {cities.map(city => <Region text={[`"${city}"`]} key={city} />)}
                    </AmberArray>
                </FunctionCall>
            </button>
        </div>
    );
}

export default function EditorSimulation() {
    const [view, setView] = useState<View>("editor");
    const [cities, setCities] = useState(["Warsaw", "London", "Tokyo"]);
    const [history, setHistory] = useState<string[][]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const output = useRef<HTMLDivElement>(null);
    const editor = useRef<HTMLDivElement>(null);
    const terminal = useRef<HTMLDivElement>(null);
    const flipFrom = useRef<{ element: HTMLElement; rect: DOMRect; opacity: string }[] | null>(null);
    const flips = useRef(new Map<HTMLElement, Animation>());

    // On narrow screens the split view stacks the windows in rows instead of
    // sliding grid columns, which CSS cannot interpolate. Record where the
    // windows are now and glide them from there once React has moved them.
    function changeView(next: View) {
        if (next === view) return;
        const involvesSplit = view === "split" || next === "split";
        if (involvesSplit && editor.current && terminal.current
            && matchMedia("(max-width: 920px)").matches
            && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            flipFrom.current = [editor.current, terminal.current].map(element => ({
                element,
                rect: element.getBoundingClientRect(),
                opacity: getComputedStyle(element).opacity,
            }));
        }
        setView(next);
    }

    useLayoutEffect(() => {
        const first = flipFrom.current;
        flipFrom.current = null;
        if (!first) return;
        // Turn off the CSS transitions before the new styles are computed,
        // otherwise they would override the animation below.
        for (const { element } of first) element.style.transition = "none";
        for (const { element, rect: from, opacity } of first) {
            element.getAnimations().forEach(animation => animation.cancel());
            const to = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            const transform = style.transform === "none" ? "" : style.transform;
            const [originX, originY] = style.transformOrigin.split(" ").map(parseFloat);
            const parent = element.offsetParent as HTMLElement;
            const box = parent.getBoundingClientRect();
            // The transform origin stays put under the element's own
            // transform, so it anchors the extra translate and scale.
            const ox = box.left + parent.clientLeft + element.offsetLeft + originX;
            const oy = box.top + parent.clientTop + element.offsetTop + originY;
            const scale = from.width / to.width;
            const height = element.offsetHeight;
            const startHeight = from.height / (scale * (to.height / height));
            const tx = from.left + scale * (ox - to.left) - ox;
            const ty = from.top + scale * (oy - to.top) - oy;
            const animation = element.animate([
                { transform: `translate(${tx}px, ${ty}px) scale(${scale}) ${transform}`, height: `${startHeight}px`, opacity },
                { transform: transform || "none", height: `${height}px`, opacity: style.opacity },
            ], { duration: 560, easing: "cubic-bezier(.2,.85,.25,1)" });
            flips.current.set(element, animation);
            animation.onfinish = () => {
                if (flips.current.get(element) !== animation) return;
                flips.current.delete(element);
                element.style.transition = "";
            };
        }
    }, [view]);

    useEffect(() => {
        if (output.current) output.current.scrollTop = output.current.scrollHeight;
    }, [history, isRunning, view]);

    async function runScript() {
        if (isRunning) return;
        if (view === "editor") changeView("terminal");
        setIsRunning(true);
        const input = history.length ? getNewCities() : cities;
        setCities(input);
        const results = await Promise.all(input.map(getWeather));
        setHistory(prev => [...prev, results]);
        setIsRunning(false);
    }

    const runButton = (
        <button className={styles.run} type="button" onClick={runScript} disabled={isRunning}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                <path d="M2 0 12 6 2 12Z" />
            </svg>
            {isRunning ? "Running…" : "Run"}
        </button>
    );

    return (
        <section id="demo" className={styles.demo}>
            <h2>See it in action</h2>
            <p>Run the script to check the weather in three cities.</p>
            <div className={styles.workspace} data-view={view}>
                <div className={styles.editor} ref={editor}>
                    <div className={styles.bar}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/amber-logo.svg" width={20} height={20} alt="" loading="lazy" decoding="async" />
                        weather.ab
                        {view === "editor" && runButton}
                    </div>
                    <WeatherScript cities={cities} run={runScript} disabled={isRunning || view === "terminal"} />
                    {view === "terminal" && (
                        <button className={styles.activate} type="button" aria-label="Show editor" onClick={() => changeView("editor")} />
                    )}
                </div>
                <div className={styles.terminal} ref={terminal}>
                    <div className={styles.bar}>
                        <span aria-hidden="true">&gt;_</span> Terminal
                        {view !== "editor" && runButton}
                    </div>
                    <div className={styles.output} ref={output} role="log" tabIndex={view === "editor" ? -1 : 0} aria-label="Weather script output">
                        {history.map((results, i) => (
                            <div className={styles.entry} key={i}>
                                <span>$</span> amber run weather.ab
                                {results.map((line, index) => (
                                    <div key={index} style={{ animationDelay: `${index * 110}ms` }}>{line}</div>
                                ))}
                            </div>
                        ))}
                        {isRunning && (
                            <div className={styles.loading}>
                                <span>$</span> amber run weather.ab
                                <div>Fetching weather…</div>
                            </div>
                        )}
                        {!isRunning && <div className={styles.prompt}><span>$</span> {!history.length && "amber run weather.ab"}</div>}
                    </div>
                    {view === "editor" && (
                        <button className={styles.activate} type="button" aria-label="Show terminal" onClick={() => changeView("terminal")} />
                    )}
                </div>
            </div>
            <Dock view={view} onChange={changeView} />
        </section>
    );
}
