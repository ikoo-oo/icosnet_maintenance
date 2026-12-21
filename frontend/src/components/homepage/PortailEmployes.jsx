import { useEffect } from "react";
import "./PortailEmployes.css";
import equipement from "../../assets/equipement.png";
import Header from "../header/Header";
import Footer from "../footer/Footer";
import { useLanguage } from "../../context/LanguageContext"
import { useNavigate } from "react-router-dom";

export default function PortailEmployes() {
  const { t, isRtl } = useLanguage();
  const navigate = useNavigate();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const staticDir = params.get("static");
    const eyes = Array.from(document.querySelectorAll(".portail-employes .eye")).map((el) => ({
      el,
      pupil: el.querySelector(".pupil"),
      x: 0,
      y: 0,
    }));
    if (!eyes.length) return;

    let frameId;
    let active = false;
    let px = window.innerWidth / 2;
    let py = window.innerHeight * 0.42;

    const probe = params.get("probe");
    if (probe) {
      const [x, y] = probe.split(",").map(Number);
      px = x;
      py = y;
      active = true;
    }

    const metrics = () => {
      eyes.forEach((eye) => {
        const rect = eye.el.getBoundingClientRect();
        const pupilRect = eye.pupil.getBoundingClientRect();
        eye.cx = rect.left + rect.width / 2;
        eye.cy = rect.top + rect.height / 2;
        eye.rx = Math.max(0, (rect.width - pupilRect.width) / 2) * 0.92;
        eye.ry = Math.max(0, (rect.height - pupilRect.height) / 2) * 0.92;
      });
    };

    const apply = (eye) => {
      eye.pupil.style.setProperty("--px", `${eye.x.toFixed(2)}px`);
      eye.pupil.style.setProperty("--py", `${eye.y.toFixed(2)}px`);
    };

    const ctaVector = (eye) => {
      const cta = document.getElementById("cta");
      if (!cta) return [0, 0];
      const rect = cta.getBoundingClientRect();
      return [rect.left + rect.width / 2 - eye.cx, rect.top + rect.height / 2 - eye.cy];
    };

    metrics();

    if (staticDir) {
      eyes.forEach((eye) => {
        const vector =
          staticDir === "left" ? [-1, 0.16] :
          staticDir === "down" ? [0.06, 1] :
          ctaVector(eye);
        const length = Math.hypot(vector[0], vector[1]) || 1;
        eye.x = (vector[0] / length) * eye.rx * 0.75;
        eye.y = (vector[1] / length) * eye.ry * 0.75;
        apply(eye);
      });
    } else {
      const onPointerMove = (event) => {
        px = event.clientX;
        py = event.clientY;
        active = true;
      };
      const onPointerLeave = () => { active = false; };
      const animate = () => {
        eyes.forEach((eye) => {
          let tx, ty;
          if (active) {
            const dx = px - eye.cx;
            const dy = py - eye.cy;
            const length = Math.hypot(dx, dy) || 1;
            const factor = Math.min(1, length / 260);
            tx = (dx / length) * eye.rx * factor;
            ty = (dy / length) * eye.ry * factor;
          } else {
            const vector = ctaVector(eye);
            const length = Math.hypot(vector[0], vector[1]) || 1;
            tx = (vector[0] / length) * eye.rx * 0.6;
            ty = (vector[1] / length) * eye.ry * 0.6;
          }
          eye.x += (tx - eye.x) * 0.14;
          eye.y += (ty - eye.y) * 0.14;
          apply(eye);
        });
        frameId = window.requestAnimationFrame(animate);
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("resize", metrics);
      frameId = window.requestAnimationFrame(animate);
      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("resize", metrics);
        window.cancelAnimationFrame(frameId);
      };
    }
    return () => { if (frameId) window.cancelAnimationFrame(frameId); };
  }, []);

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

        {/* ✅ Header intégré (remplace l'ancien <header> inline) */}
        <Header />

        <main className="wrap" id="contenu" dir={isRtl ? "rtl" : "ltr"}>
          <section className="hero-copy">
            {/* ❌ Eyebrow supprimé : redondant avec le label du Header */}
            <h1>
               {t.heroTitle}<br />
              <span className="accent">{t.heroAccent}</span>
            </h1>
            <p className="sub">{t.heroSub}</p>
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
            <div className="mascot" style={{ width: "588px", aspectRatio: "2.56932" }}>
              <img src={equipement} alt="Équipement réseau ICOS NET" draggable="false" />
              
              <div className="eye" style={{ left: "48.680%", top: "41.888%", width: "8.840%", height: "22.714%" }}>
                <div className="pupil eq-pupil" />
              </div>
              <div className="eye" style={{ left: "66.361%", top: "40.118%", width: "8.266%", height: "21.239%" }}>
                <div className="pupil eq-pupil" />
              </div>
            </div>
            <div className="shadow-pad" />
          </section>
        </main>
      </div> 
      <Footer />
    </div>
  );
}