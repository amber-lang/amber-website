"use client";

import { useEffect, useRef } from "react";
import CopyButton from "@/components/atoms/CopyButton/CopyButton";
import { example } from "@/components/atoms/AmberSyntax/examples";
import syntax from "@/components/atoms/AmberSyntax/AmberSyntax.module.css";
import { codeField } from "./codeField";
import styles from "./JumbotronCode.module.css";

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

export default function JumbotronCode() {
    const field = useRef<HTMLCanvasElement>(null);
    const snippet = useRef<HTMLPreElement>(null);

    useEffect(() => {
        if (field.current && snippet.current) return codeField(field.current, snippet.current);
    }, []);

    return (
        <>
            <canvas className={styles.field} ref={field} aria-hidden="true" />
            <div className={styles.example}>
                <pre ref={snippet}><code>{example.split(/("[^"]*"|\w+)/g).map((token, i) => {
                    const color = token.startsWith('"') ? syntax.region : tokens[token];
                    return color ? <span className={color} key={i}>{token}</span> : token;
                })}</code></pre>
                <CopyButton text={example} label="Copy amber example" />
            </div>
        </>
    );
}
