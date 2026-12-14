import Image from "next/image";
import styles from "./CompetitionAward.module.css";
import imageUniversityWroclaw from "@/../public/university-wroclaw.svg";
import imagePawelKaras from "@/../public/photos/pawel-karas.jpeg";

export default function CompetitionAward() {
    return (
        <section className={styles.section}>
            <div className={styles.details}>
                <h2>
                    <a href="https://ii.uni.wroc.pl/instytut/aktualnosci/578">
                        First place for the best bachelor’s thesis in computer science
                    </a>
                </h2>
                <Image className={styles.logo} src={imageUniversityWroclaw} alt="Uniwersytet Wrocławski" />
            </div>
            <figure>
                <Image
                    src={imagePawelKaras}
                    alt="Paweł Karaś presenting in a lecture hall"
                    placeholder="blur"
                    sizes="(max-width: 760px) 90vw, (max-width: 1330px) 44vw, 580px"
                />
                <figcaption>
                    <a className={styles.author} href="https://github.com/Ph0enixKM">Paweł Karaś</a> · Project founder
                </figcaption>
            </figure>
        </section>
    );
}
