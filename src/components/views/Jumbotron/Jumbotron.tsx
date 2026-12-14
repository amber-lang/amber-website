import CallToActionButton from "@/components/atoms/CallToActionButton/CallToActionButton";
import CopyInstaller from "@/components/atoms/CopyInstaller/CopyInstaller";
import JumbotronCode from "./JumbotronCode";
import ShellName from "./ShellName";
import styles from "./Jumbotron.module.css";

export default function Jumbotron() {
    return (
        <section className={styles.hero}>
            <div className={styles.inner}>
                <div className={styles.text} data-hero-copy>
                    <h1>
                        Write <span className={styles.name}>amber</span>
                        <br />
                        <span className={styles.bash}>Run </span><ShellName />
                    </h1>
                    <p>A modern, type-safe language that compiles to shell code. Catch errors before your scripts run.</p>
                    <div className={styles.actions}>
                        <CallToActionButton />
                        <a className={styles.demo} href="https://docs.amber-lang.com">
                            <span>see_docs<span className={styles.parens}>()</span></span>
                        </a>
                    </div>
                    <div className={styles.install}>
                        <CopyInstaller />
                    </div>
                </div>
                <JumbotronCode />
            </div>
        </section>
    );
}
