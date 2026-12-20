import { useEffect } from "react";
import "./PortailEmployes.css";
import logoicosnet from "../assets/icosnetlogo.png";
import equipement from "../assets/equipement.png";

export default function PortailEmployes() {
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
        const vector = staticDir === "left" ? [-1, 0.16] : staticDir === "down" ? [0.06, 1] : ctaVector(eye);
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
          let tx;
          let ty;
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

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div className="portail-employes">
      <div className="stage">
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
            <symbol id="sw" viewBox="0 0 140 46">
              <rect x="2.5" y="2.5" width="135" height="41" rx="9" fill="none" stroke="currentColor" strokeWidth="2.6" />
              <g fill="currentColor">
                <rect x="15" y="24" width="11" height="9" rx="1.6" /><rect x="31" y="24" width="11" height="9" rx="1.6" /><rect x="47" y="24" width="11" height="9" rx="1.6" /><rect x="63" y="24" width="11" height="9" rx="1.6" /><rect x="79" y="24" width="11" height="9" rx="1.6" /><rect x="95" y="24" width="11" height="9" rx="1.6" /><circle cx="117" cy="14" r="3" /><circle cx="127" cy="14" r="3" /><rect x="15" y="12" width="42" height="4" rx="2" />
              </g>
            </symbol>
            <symbol id="rt" viewBox="0 0 120 78">
              <rect x="6" y="46" width="108" height="26" rx="9" fill="none" stroke="currentColor" strokeWidth="2.6" />
              <g stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round"><path d="M30 46 V26" /><path d="M90 46 V26" /><path d="M48 22 a16 16 0 0 1 24 0" /><path d="M54 30 a8 8 0 0 1 12 0" /></g>
              <g fill="currentColor"><circle cx="22" cy="59" r="3" /><circle cx="34" cy="59" r="3" /><rect x="86" y="55" width="18" height="7" rx="3.5" /></g>
            </symbol>
          </defs>
        </svg>

        <svg className="deco float-b" viewBox="0 0 200 120" style={{ left: "-90px", top: "120px", width: "360px", opacity: 0.55, filter: "blur(9px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-a" viewBox="0 0 200 120" style={{ right: "-60px", top: "150px", width: "300px", opacity: 0.9, filter: "blur(1.5px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-a" viewBox="0 0 200 120" style={{ left: "44%", top: "21%", width: "130px", opacity: 0.8, filter: "blur(.4px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-b" viewBox="0 0 200 120" style={{ left: "47%", bottom: "16%", width: "180px", opacity: 0.72, filter: "blur(1px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-b" viewBox="0 0 200 120" style={{ right: "-110px", bottom: "-70px", width: "430px", opacity: 0.6, filter: "blur(7px)" }} aria-hidden="true"><use href="#cl" /></svg>

        <svg className="net net-d" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" stroke="#0A2540" strokeOpacity=".14" strokeWidth="2" strokeLinecap="round" strokeDasharray="1.5 9"><path d="M1075 400 C1150 330 1210 300 1268 262" /><path d="M905 655 C830 720 770 745 705 775" /></g>
          <g><circle cx="1268" cy="262" r="4.5" fill="#08A1D9" fillOpacity=".55" /><circle cx="1268" cy="262" r="9" fill="none" stroke="#08A1D9" strokeOpacity=".25" strokeWidth="2" /><circle cx="705" cy="775" r="4.5" fill="#08A1D9" fillOpacity=".45" /><circle cx="705" cy="775" r="9" fill="none" stroke="#08A1D9" strokeOpacity=".2" strokeWidth="2" /></g>
        </svg>
        <svg className="net net-m" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" stroke="#0A2540" strokeOpacity=".13" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="1.5 8"><path d="M300 560 C330 500 345 470 352 420" /><path d="M95 640 C60 680 45 705 38 745" /></g>
          <circle cx="352" cy="420" r="3.6" fill="#08A1D9" fillOpacity=".5" /><circle cx="38" cy="745" r="3.6" fill="#08A1D9" fillOpacity=".4" />
        </svg>
        <svg className="icon-ghost sw-ghost" style={{ left: "104px", bottom: "74px", width: "132px", opacity: 0.08 }} viewBox="0 0 140 46" aria-hidden="true"><use href="#sw" /></svg>
        <svg className="icon-ghost rt-ghost" style={{ right: "120px", bottom: "96px", width: "104px", opacity: 0.07 }} viewBox="0 0 120 78" aria-hidden="true"><use href="#rt" /></svg>

        <header>
          <img className="logo" src={logoicosnet} alt="ICOS NET" />
          <span className="tag">Portail employés</span>
        </header>

        <main className="wrap">
          <section className="hero-copy">
            <p className="eyebrow">Portail employés</p>
            <h1>Votre portail employés,<br /><span className="accent">dans le nuage.</span></h1>
            <p className="sub">Accédez à vos outils et services internes en toute simplicité.</p>
            <button className="btn" id="cta" type="button" onClick={() => window.location.href = "signin.html"}>
              Se connecter
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 12h15" /><path d="m13.5 6 6 6-6 6" /></svg>
            </button>
          </section>
          <section className="hero-art" aria-hidden="false">
            <div className="mascot" style={{ width: "588px", aspectRatio: "2.56932" }}>
              <img src={equipement} alt="Équipement réseau ICOS NET" draggable="false" />
              <div className="eye" style={{ left: "48.680%", top: "41.888%", width: "8.840%", height: "22.714%" }}><div className="pupil eq-pupil" /></div>
              <div className="eye" style={{ left: "66.361%", top: "40.118%", width: "8.266%", height: "21.239%" }}><div className="pupil eq-pupil" /></div>
            </div>
            <div className="shadow-pad" />
          </section>
        </main>
      </div>
    </div>
  );
}
