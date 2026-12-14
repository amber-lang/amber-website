import styles from "./Features.module.css";
import Image from "next/image";

import iconSyntax from "@/../public/icons/syntax.svg";
import iconRuntime from "@/../public/icons/runtime.svg";
import iconTypes from "@/../public/icons/types.svg";
import iconDocs from "@/../public/icons/docs.svg";
import iconInterop from "@/../public/icons/interop.svg";
import iconStdlib from "@/../public/icons/stdlib.svg";

const FEATURES = [
    {
        icon: iconSyntax,
        title: "Modern Syntax",
        paragraph: "Write scripts with familiar JavaScript-like syntax."
    },
    {
        icon: iconRuntime,
        title: "Runtime Safety",
        paragraph: "Handle commands that can fail before you run your script."
    },
    {
        icon: iconTypes,
        title: "Type Safety",
        paragraph: "Use strong typing to catch bugs at compile time."
    },
    {
        icon: iconDocs,
        title: "Instant Docs",
        paragraph: "Generate documentation automatically."
    },
    {
        icon: iconInterop,
        title: "Works with bash",
        paragraph: "Interoperate with bash scripts."
    },
    {
        icon: iconStdlib,
        title: "Standard Library",
        paragraph: "Work with text, files and arrays using built-in functions."
    }
];

export default function Features() {
    return (
        <section id="features" className={styles.section}>
            <h2>Why amber?</h2>
            <div className={styles.grid}>
                {FEATURES.map(feature => (
                    <div className={styles.feature} key={feature.title}>
                        <Image src={feature.icon} alt="" width={46} height={46} />
                        <h3>{feature.title}</h3>
                        <p>{feature.paragraph}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
