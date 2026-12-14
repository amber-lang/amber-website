"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import CopyButton from "@/components/atoms/CopyButton/CopyButton";
import syntax from "@/components/atoms/AmberSyntax/AmberSyntax.module.css";
import styles from "./JumbotronCode.module.css";

const example = `fun greet(name: Text): Text {
    return "Hello, {name}!"
}

let names = ["amber", "bash"]
for name in names {
    echo(greet(name))
}`;

const tokens: Record<string, string> = {
    fun: syntax.keyword,
    return: syntax.keyword,
    let: syntax.keyword,
    for: syntax.keyword,
    in: syntax.keyword,
    greet: syntax.function,
    echo: syntax.function,
    Text: syntax.type,
};

function highlight(line: string) {
    return line.split(/("[^"]*"|\w+)/g).map((token, i) => {
        const color = token.startsWith('"') ? syntax.region : tokens[token];
        return color ? <span className={color} key={i}>{token}</span> : token;
    });
}

export default function JumbotronCode() {
    const [replay, setReplay] = useState(0);

    return (
        <figure className={styles.window}>
            <figcaption className={styles.bar}>
                <span className={styles.dots} aria-hidden="true" />
                <span className={styles.file}>
                    <Image src="/amber-logo.svg" alt="" width={19} height={19} />
                    hello.ab
                </span>
                <div className={styles.controls}>
                    <button className={styles.replay} type="button" aria-label="Replay example" title="Replay example" onClick={() => setReplay(n => n + 1)}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 11a9 9 0 1 1 2.5 7.3M3 4v7h7" />
                        </svg>
                    </button>
                    <CopyButton text={example} label="Copy amber example" />
                </div>
            </figcaption>
            <div key={replay}>
                <pre className={styles.source}><code>{example.split("\n").map((line, i) => (
                    <Fragment key={i}>
                        {i > 0 && "\n"}
                        <span className={styles.line} style={{ animationDelay: `${i * 110}ms` }}>
                            {highlight(line)}
                        </span>
                    </Fragment>
                ))}</code></pre>
                <div className={styles.shell}>
                    <div className={styles.command}><span className={styles.prompt}>$</span> amber run hello.ab</div>
                    <samp>Hello, amber!<br />Hello, bash!</samp>
                </div>
            </div>
        </figure>
    );
}
