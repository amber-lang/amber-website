import Image from "next/image";
import CallToActionButton from "@/components/atoms/CallToActionButton/CallToActionButton";
import CopyInstaller from "@/components/atoms/CopyInstaller/CopyInstaller";
import JumbotronCode from "./JumbotronCode";
import styles from "./Jumbotron.module.css";

function Waves() {
    return (
        <svg className={styles.waves} viewBox="0 0 1440 660" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <defs>
                <linearGradient id="thread" x1="0" x2="1" y1="0" y2="0">
                    <stop stopColor="#ec4902" stopOpacity="0" />
                    <stop offset=".35" stopColor="#fb5800" stopOpacity=".4" />
                    <stop offset=".63" stopColor="#ff9927" />
                    <stop offset=".85" stopColor="#f54b00" />
                    <stop offset="1" stopColor="#ff9a24" />
                </linearGradient>
            </defs>
            <g stroke="url(#thread)" strokeWidth=".95" className={styles.ribbon}>
                {Array.from({ length: 44 }, (_, i) => (
                    <path key={i} opacity={0.9 - i * 0.015}
                        d={`M 90 ${730 - i * 4} C 580 ${740 - i * 8}, 600 ${450 + i * 7}, 960 ${535 + i * 3} S 1270 ${270 - i * 9}, 1470 ${150 - i * 5}`} />
                ))}
            </g>
            <g stroke="url(#thread)" strokeWidth=".95" className={styles.ribbon}>
                {Array.from({ length: 36 }, (_, i) => (
                    <path key={i} opacity={0.13 + i * 0.012}
                        d={`M 265 ${760 - i * 3} C 605 ${340 + i * 12}, 1040 ${900 - i * 8}, 1240 ${350 + i * 5} C 1330 ${135 + i * 9}, 1350 ${120 + i * 9}, 1480 ${65 + i * 8}`} />
                ))}
            </g>
        </svg>
    );
}

export default function Jumbotron() {
    const isDecember = new Date().getMonth() === 11;

    return (
        <section className={styles.hero}>
            <Waves />
            <div className={styles.inner}>
                <div className={styles.text}>
                    <h1>
                        Write <span className={styles.name}>
                            {isDecember && (
                                <Image className={styles.hat} src="/logotypes/winter-hat.png" alt="" width={80} height={80} priority />
                            )}
                            Amber.
                        </span>
                        <br />
                        <span className={styles.bash}>Run Bash.</span>
                    </h1>
                    <p>A modern, type-safe language that compiles to Bash. Catch errors before your scripts run.</p>
                    <div className={styles.actions}>
                        <CallToActionButton />
                        <a className={styles.demo} href="#demo">
                            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                                <path d="M5 3.8a1 1 0 0 1 1.5-.86l10.2 6.2a1 1 0 0 1 0 1.72l-10.2 6.2A1 1 0 0 1 5 16.2Z" />
                            </svg>
                            Live demo
                        </a>
                    </div>
                    <CopyInstaller />
                </div>
                <JumbotronCode />
            </div>
        </section>
    );
}
