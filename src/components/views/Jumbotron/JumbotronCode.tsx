import Image from "next/image";
import CopyButton from "@/components/atoms/CopyButton/CopyButton";
import syntax from "@/components/atoms/AmberSyntax/AmberSyntax.module.css";
import styles from "./JumbotronCode.module.css";

const example = `fun greet(name: Text): Text {
    return "Hello, {name}!"
}

let names = ["Amber", "Bash"]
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
    return (
        <figure className={styles.window}>
            <figcaption className={styles.bar}>
                <span className={styles.dots} aria-hidden="true" />
                <span className={styles.file}>
                    <Image src="/amber-logo.svg" alt="" width={19} height={19} />
                    hello.ab
                </span>
                <CopyButton text={example} label="Copy Amber example" />
            </figcaption>
            <pre className={styles.source}><code>{example.split("\n").map((line, i) => (
                <span className={styles.line} key={i}>{highlight(line)}{"\n"}</span>
            ))}</code></pre>
            <div className={styles.shell}>
                <div><span className={styles.prompt}>$</span> amber run hello.ab</div>
                <samp>Hello, Amber!<br />Hello, Bash!</samp>
            </div>
        </figure>
    );
}
