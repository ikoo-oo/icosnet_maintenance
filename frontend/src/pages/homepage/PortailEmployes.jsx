import "./PortailEmployes.css";
import poste from "../../assets/poste-maintenance.jpg";
import "../../assets/art.css";
import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import { useLanguage } from "../../context/LanguageContext"
import { useNavigate } from "react-router-dom";

export default function PortailEmployes() {
  const { t, isRtl } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="portail-employes">
      <div className="stage">
        {/* Dégradé + nuages SVG (conservés, ils font "cloud") */}
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs>
            <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset=".68" stopColor="#F3F9FE" />
              <stop offset="1" stopColor="#D9EAF7" />
            </linearGradient>
            <symbol id="cl" viewBox="0 0 200 120">
              <path d="M46 98 C25 98 10 84 12 67 C14 52 26 44 38 44 C40 26 56 14 74 16 C82 6 98 2 112 8 C128 2 146 10 152 26 C170 26 186 41 186 59 C188 80 171 96 150 98 Z" fill="url(#cg)" />
            </symbol>
          </defs>
        </svg>

        {/* Nuages décoratifs (conservés) */}
        <svg className="deco float-b" viewBox="0 0 200 120" style={{ left: "-90px", top: "120px", width: "360px", opacity: 0.55, filter: "blur(9px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-a" viewBox="0 0 200 120" style={{ right: "-60px", top: "150px", width: "300px", opacity: 0.9, filter: "blur(1.5px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-a" viewBox="0 0 200 120" style={{ left: "44%", top: "21%", width: "130px", opacity: 0.8, filter: "blur(.4px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-b" viewBox="0 0 200 120" style={{ left: "47%", bottom: "16%", width: "180px", opacity: 0.72, filter: "blur(1px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-b" viewBox="0 0 200 120" style={{ right: "-110px", bottom: "-70px", width: "430px", opacity: 0.6, filter: "blur(7px)" }} aria-hidden="true"><use href="#cl" /></svg>

        
        <Header />

        <main className="wrap" id="contenu" dir={isRtl ? "rtl" : "ltr"}>
          <section className="hero-copy">
            <h1>
               {t.heroTitle}<br />
              <span className="accent">{t.heroAccent}</span>
            </h1>
            <p className="sub">{t.heroSub}</p>
            <ul className="domains">
              <li><b>Hard Maintenance</b> {t.hardScope}</li>
              <li><b>Soft Maintenance</b> {t.softScope}</li>
            </ul>
           <button
              className="btn"
              id="cta"
              type="button"
              onClick={() => navigate("/connexion")}
            >
              {t.loginBtn}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2.1"
                   strokeLinecap="round" strokeLinejoin="round">
                <path d="M4.5 12h15" />
                <path d="m13.5 6 6 6-6 6" />
              </svg>
            </button>
          </section>

          <section className="hero-art" aria-hidden="false">
            <div className="art" style={{ "--w": "640px" }}>
              <img src={poste} alt="Poste informatique : maintenance matérielle et logicielle ICOSNET" />
              <span className="glow" style={{ left: "67.5%", top: "63.5%" }} />
              <span className="glow" style={{ left: "56%", top: "70.5%" }} />
            </div>
          </section>
        </main>
      </div> 
      <Footer />
    </div>
  );
}