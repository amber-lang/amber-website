import Jumbotron from "@/components/views/Jumbotron/Jumbotron";
import Nav from "@/components/views/Nav/Nav";
import styles from "./page.module.css";
import Features from "@/components/views/Features/Features";
import Footer from "@/components/views/Footer/Footer";
import EditorSimulation from "@/components/views/EditorSimulation/EditorSimulation";
import CompetitionAward from "@/components/views/CompetitionAward/CompetitionAward";
import SupportedBy from "@/components/views/SupportedBy/SupportedBy";

export const revalidate = 86400;

export default function Home() {
  return (
    <main className={styles.main}>
        <Nav />
        <Jumbotron />
        <SupportedBy />
        <EditorSimulation />
        <Features />
        <CompetitionAward />
        <Footer />
    </main>
  );
}
