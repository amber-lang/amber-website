import styles from "./CallToActionButton.module.css";

export default function CallToActionButton() {
    return (
        <a className={styles.cta} href="https://docs.amber-lang.com">
            <span>get_started<span className={styles.parens}>()</span></span>
        </a>
    );
}
