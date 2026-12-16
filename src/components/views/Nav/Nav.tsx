import SnowToggle from "@/components/atoms/Snowfall/SnowToggle";
import styles from "./Nav.module.css";

export default function Nav() {
    const month = new Date().getMonth();
    const isDecember = month === 11;
    // Snow keeps falling through January, after the hat is gone.
    const isSnowSeason = month === 11 || month === 0;

    return (
        <nav className={styles.nav} aria-label="Main">
            <div className={styles.inner}>
                <a className={styles.brand} href="#" aria-label="amber home">
                    <span className={styles.mark}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/amber-logo.svg" alt="" width={45} height={45} decoding="async" fetchPriority="high" />
                        {isDecember && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img className={styles.hat} src="/logotypes/winter-hat.webp" alt="" width={40} height={40} decoding="async" />
                        )}
                    </span>
                    amber
                </a>
                <a href="#features" className={styles.features}>Features</a>
                <a href="https://docs.amber-lang.com">Docs</a>
                <a href="https://discord.gg/cjHjxbsDvZ">Discord</a>
                {isSnowSeason && <SnowToggle />}
                <a className={styles.github} href="https://github.com/amber-lang/Amber" aria-label="GitHub">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.31-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.18a4.63 4.63 0 0 1 1.24 3.22c0 4.61-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
                    </svg>
                    <span>GitHub</span>
                </a>
            </div>
        </nav>
    );
}
