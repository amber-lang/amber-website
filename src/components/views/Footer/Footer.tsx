import AmberCrystal from "./AmberCrystal";
import CallToActionButton from "@/components/atoms/CallToActionButton/CallToActionButton";
import SeasonalLogoType from "@/components/atoms/LogoType/LogoType";
import styles from "./Footer.module.css";

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.cta}>
                <h2>Discover the joy of shell scripting.</h2>
                <CallToActionButton />
                <AmberCrystal />
            </div>
            <div className={styles.bottom}>
                <a className={styles.logo} href="#" aria-label="amber home"><SeasonalLogoType /></a>
                <span>© {new Date().getFullYear()} amber</span>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/analytics">View telemetry data</a>
            </div>
        </footer>
    );
}
