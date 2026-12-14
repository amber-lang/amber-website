import styles from "./CallToActionButton.module.css";

export default function CallToActionButton() {
    return (
        <a className={styles.cta} href="https://docs.amber-lang.com">
            Get started
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12h16m-7-7 7 7-7 7" />
            </svg>
        </a>
    );
}
