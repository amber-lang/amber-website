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
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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
    return (
        <div className={styles.dock} role="group" aria-label="Demo windows">
            <button type="button" aria-label="Editor" title="Editor" aria-pressed={view === "editor"} onClick={() => onChange("editor")}>
                <Image src="/icons/amber-file.webp" alt="" width={46} height={46} unoptimized />
            </button>
            <button type="button" aria-label="Terminal" title="Terminal" aria-pressed={view === "terminal"} onClick={() => onChange("terminal")}>
                <Image src="/icons/terminal.webp" alt="" width={46} height={46} unoptimized />
            </button>
            <button type="button" aria-label="Split view" title="Split view" aria-pressed={view === "split"} onClick={() => onChange("split")}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <rect x="2.5" y="4" width="19" height="16" rx="3" />
                    <path d="M12 4v16" />
                </svg>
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

    useEffect(() => {
        if (output.current) output.current.scrollTop = output.current.scrollHeight;
    }, [history, isRunning, view]);

    async function runScript() {
        if (isRunning) return;
        if (view === "editor") setView("terminal");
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
                <div className={styles.editor}>
                    <div className={styles.bar}>
                        <Image src="/amber-logo.svg" width={20} height={20} alt="" />
                        weather.ab
                        {view === "editor" && runButton}
                    </div>
                    <WeatherScript cities={cities} run={runScript} disabled={isRunning || view === "terminal"} />
                    {view === "terminal" && (
                        <button className={styles.activate} type="button" aria-label="Show editor" onClick={() => setView("editor")} />
                    )}
                </div>
                <div className={styles.terminal}>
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
                        <button className={styles.activate} type="button" aria-label="Show terminal" onClick={() => setView("terminal")} />
                    )}
                </div>
            </div>
            <Dock view={view} onChange={setView} />
        </section>
    );
}
