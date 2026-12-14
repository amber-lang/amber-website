import Image from "next/image";
import styles from "./CompetitionAward.module.css";
import imageUniversityWroclaw from "@/../public/university-wroclaw.svg";
import imagePawelKaras from "@/../public/photos/pawel-karas.jpeg";

export default function CompetitionAward() {
    return (
        <section className={styles.section}>
            <div className={styles.details}>
                <p>University of Wrocław · 2024</p>
                <h2>Best Engineering Project in Technology</h2>
                <Image className={styles.logo} src={imageUniversityWroclaw} alt="Uniwersytet Wrocławski" />
                <a href="https://ii.uni.wroc.pl/instytut/aktualnosci/578">
                    Read about the award <span aria-hidden="true">↗</span>
                </a>
            </div>
            <figure>
                <Image
                    src={imagePawelKaras}
                    alt="Paweł Karaś presenting in a lecture hall"
                    placeholder="blur"
                    sizes="(max-width: 760px) 90vw, (max-width: 1330px) 44vw, 580px"
                />
                <figcaption>Paweł Karaś · Project founder</figcaption>
            </figure>
        </section>
    );
}
