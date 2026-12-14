import Image from "next/image";
import CallToActionButton from "@/components/atoms/CallToActionButton/CallToActionButton";
import CopyInstaller from "@/components/atoms/CopyInstaller/CopyInstaller";
import JumbotronCode from "./JumbotronCode";
import styles from "./Jumbotron.module.css";

export default function Jumbotron() {
    const isDecember = new Date().getMonth() === 11;

    return (
        <section className={styles.hero}>
            <div className={styles.inner}>
                <div className={styles.text} data-hero-copy>
                    <h1>
                        Write <span className={styles.name}>
                            {isDecember && (
                                <Image className={styles.hat} src="/logotypes/winter-hat.png" alt="" width={80} height={80} priority />
                            )}
                            amber.
                        </span>
                        <br />
                        <span className={styles.bash}>Run bash.</span>
                    </h1>
                    <p>A modern, type-safe language that compiles to bash. Catch errors before your scripts run.</p>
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
