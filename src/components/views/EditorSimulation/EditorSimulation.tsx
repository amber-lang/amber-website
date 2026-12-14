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

function WeatherScript({ cities }: { cities: string[] }) {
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
            <div className={styles.call}>
                <FunctionCall name="get_weather">
                    <AmberArray>
                        {cities.map(city => <Region text={[`"${city}"`]} key={city} />)}
                    </AmberArray>
                </FunctionCall>
            </div>
        </div>
    );
}

export default function EditorSimulation() {
    const [cities, setCities] = useState(["Warsaw", "London", "Tokyo"]);
    const [history, setHistory] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const output = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (output.current) output.current.scrollTop = output.current.scrollHeight;
    }, [history, isRunning]);

    async function runScript() {
        if (isRunning) return;
        setIsRunning(true);
        const input = history.length ? getNewCities() : cities;
        setCities(input);
        const results = await Promise.all(input.map(getWeather));
        setHistory(prev => [...prev, results.join("\n")]);
        setIsRunning(false);
    }

    return (
        <section id="demo" className={styles.demo}>
            <h2>See it in action</h2>
            <p>Run the script to check the weather in three cities.</p>
            <div className={styles.workspace}>
                <div className={styles.editor}>
                    <div className={styles.bar}>
                        <Image src="/amber-logo.svg" width={20} height={20} alt="" />
                        weather.ab
                    </div>
                    <WeatherScript cities={cities} />
                </div>
                <div className={styles.terminal}>
                    <div className={styles.bar}>
                        <span aria-hidden="true">&gt;_</span> Terminal
                        <button className={styles.run} type="button" onClick={runScript} disabled={isRunning}>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                                <path d="M2 0 12 6 2 12Z" />
                            </svg>
                            {isRunning ? "Running…" : "Run"}
                        </button>
                    </div>
                    <div className={styles.output} ref={output} role="log" tabIndex={0} aria-label="Weather script output">
                        {history.map((result, i) => (
                            <div key={i}>
                                <span>$</span> amber run weather.ab
                                <div>{result}</div>
                            </div>
                        ))}
                        {isRunning || !history.length ? (
                            <div>
                                <span>$</span> amber run weather.ab
                                {isRunning && <div>Fetching weather…</div>}
                            </div>
                        ) : <span>$</span>}
                    </div>
                </div>
            </div>
        </section>
    );
}
