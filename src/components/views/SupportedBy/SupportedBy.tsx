import styles from "./SupportedBy.module.css";

const logos = [
    {
        src: "/supportedby/nlnet.svg",
        alt: "NLnet",
        width: 449,
        height: 168,
        href: "https://nlnet.nl/project/Amber/",
    },
    {
        src: "/supportedby/nlnet-zero-commons.svg",
        alt: "NLnet Zero Commons",
        width: 540,
        height: 151,
        href: "https://nlnet.nl/project/Amber/",
    },
    {
        src: "/supportedby/regolo-logo.svg",
        alt: "Regolo",
        width: 1065,
        height: 193,
        href: "https://regolo.ai",
    },
];

export default function SupportedBy() {
    return (
        <div className={styles.container} data-snow-limit>
            <div className={styles.banner}>
                <div className={styles.title}>
                    <h2>Supported by</h2>
                </div>
                <div className={styles.logos}>
                    {logos.map((logo) => (
                        <a key={logo.src} href={logo.href}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={logo.src}
                                alt={logo.alt}
                                width={logo.width}
                                height={logo.height}
                                loading="lazy"
                                decoding="async"
                            />
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
}
