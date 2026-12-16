import styles from "./CompetitionAward.module.css";

export default function CompetitionAward() {
    return (
        <section className={styles.section}>
            <div className={styles.details}>
                <h2>
                    <a href="https://ii.uni.wroc.pl/instytut/aktualnosci/578">
                        First place for the best bachelor’s thesis in computer science
                    </a>
                </h2>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    className={styles.logo}
                    src="/university-wroclaw.svg"
                    alt="Uniwersytet Wrocławski"
                    width={299}
                    height={95}
                    loading="lazy"
                    decoding="async"
                />
            </div>
            <figure>
                <picture>
                    <source
                        type="image/webp"
                        srcSet="/photos/pawel-karas-700.webp 700w, /photos/pawel-karas-1400.webp 1400w"
                        sizes="(max-width: 760px) 90vw, (max-width: 1330px) 44vw, 580px"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/photos/pawel-karas.jpeg"
                        alt="Paweł Karaś presenting in a lecture hall"
                        width={1400}
                        height={786}
                        loading="lazy"
                        decoding="async"
                    />
                </picture>
                <figcaption>
                    <a className={styles.author} href="https://github.com/Ph0enixKM">Paweł Karaś</a> · Project founder
                </figcaption>
            </figure>
        </section>
    );
}
