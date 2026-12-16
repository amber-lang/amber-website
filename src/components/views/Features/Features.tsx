import styles from "./Features.module.css";

const FEATURES = [
    {
        icon: "/icons/syntax.svg",
        title: "Modern Syntax",
        paragraph: "Write scripts with familiar JavaScript-like syntax."
    },
    {
        icon: "/icons/runtime.svg",
        title: "Runtime Safety",
        paragraph: "Handle commands that can fail before you run your script."
    },
    {
        icon: "/icons/types.svg",
        title: "Type Safety",
        paragraph: "Use strong typing to catch bugs at compile time."
    },
    {
        icon: "/icons/docs.svg",
        title: "Instant Docs",
        paragraph: "Generate documentation automatically."
    },
    {
        icon: "/icons/interop.svg",
        title: "Works with bash",
        paragraph: "Interoperate with bash scripts."
    },
    {
        icon: "/icons/stdlib.svg",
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
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={feature.icon} alt="" width={46} height={46} loading="lazy" decoding="async" />
                        <h3>{feature.title}</h3>
                        <p>{feature.paragraph}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
