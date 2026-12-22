import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import nuageImg from "../../assets/cloud.png";
import "./SignIn.css";

// URL backend Django
const API_BASE = "http://localhost:8000";
const LOGIN_ENDPOINT = `${API_BASE}/api/auth/login/`;

export default function SignIn() {
  const { t, isRtl } = useLanguage();
  const navigate = useNavigate();

  // États du formulaire
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

 
  useEffect(() => {
    const ctaVector = (eye) => {
  const cta = document.getElementById("signin-btn");
  if (!cta) return [0, 0];
  const rect = cta.getBoundingClientRect();
  return [
    rect.left + rect.width / 2 - eye.cx,
    rect.top + rect.height / 2 - eye.cy,
  ];
  };
    const eyes = Array.from(
      document.querySelectorAll(".signin-page .eye")
    ).map((el) => ({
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

    metrics();

    const onPointerMove = (event) => {
      px = event.clientX;
      py = event.clientY;
      active = true;
    };
    const onPointerLeave = () => {
      active = false;
    };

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
  }, []);

  // ============================================================
  // 2. CONNEXION RÉELLE À DJANGO (JWT)
  // ============================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(LOGIN_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ Succès : on stocke les tokens JWT
        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
        if (remember) {
          localStorage.setItem("remember_email", email);
        }
        // Redirection vers le dashboard (à créer plus tard)
        navigate("/dashboard");
      } else {
        // ❌ Erreur retournée par Django
        
        if (data.detail && data.detail.includes("inactive")) {
          setError(t.accountDisabled); // "Compte désactivé, contactez l'administrateur."
        } else if (data.non_field_errors) {
          setError(data.non_field_errors[0]);
        } else {
          setError(data.detail || t.loginError);
        }
      }
    } catch (err) {
      // ❌ Erreur réseau (Django pas lancé, CORS mal configuré, etc.)
      setError(t.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="stage">

        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs>
            <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset=".68" stopColor="#F3F9FE" />
              <stop offset="1" stopColor="#D9EAF7" />
            </linearGradient>
            <symbol id="cl" viewBox="0 0 200 120">
              <path
                d="M46 98 C25 98 10 84 12 67 C14 52 26 44 38 44 C40 26 56 14 74 16 C82 6 98 2 112 8 C128 2 146 10 152 26 C170 26 186 41 186 59 C188 80 171 96 150 98 Z"
                fill="url(#cg)"
              />
            </symbol>
          </defs>
        </svg>

        <svg className="deco float-b" viewBox="0 0 200 120" style={{ left: "-90px", top: "120px", width: "360px", opacity: 0.55, filter: "blur(9px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-a" viewBox="0 0 200 120" style={{ right: "-60px", top: "150px", width: "300px", opacity: 0.9, filter: "blur(1.5px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-a" viewBox="0 0 200 120" style={{ left: "44%", top: "21%", width: "130px", opacity: 0.8, filter: "blur(.4px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-b" viewBox="0 0 200 120" style={{ left: "47%", bottom: "16%", width: "180px", opacity: 0.72, filter: "blur(1px)" }} aria-hidden="true"><use href="#cl" /></svg>
        <svg className="deco float-b" viewBox="0 0 200 120" style={{ right: "-110px", bottom: "-70px", width: "430px", opacity: 0.6, filter: "blur(7px)" }} aria-hidden="true"><use href="#cl" /></svg>

        <Header />

        <main className="wrap" id="contenu" dir={isRtl ? "rtl" : "ltr"}>
         
          <section className="form-col">
            <div className="card">
              <h2>{t.signInTitle}</h2>
              <p className="lede">{t.signInSubtitle}</p>

              <form onSubmit={handleSubmit} noValidate>
                {/* Message d'erreur */}
                {error && (
                  <div className="alert alert-error" role="alert">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                      strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4" />
                      <path d="M12 16h.01" />
                    </svg>
                    {error}
                  </div>
                )}

                {/* Champ email */}
                <div className="field">
                  <label htmlFor="email">{t.emailLabel}</label>
                  <div className="control">
                    <span className="lead">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                        strokeLinejoin="round">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <path d="m4 7 8 6 8-6" />
                      </svg>
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      inputMode="email"
                      required
                      placeholder={t.emailPlaceholder}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Champ mot de passe */}
                <div className="field">
                  <label htmlFor="password">{t.passwordLabel}</label>
                  <div className="control">
                    <span className="lead">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                        strokeLinejoin="round">
                        <rect x="4.5" y="10.5" width="15" height="10" rx="3" />
                        <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
                      </svg>
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder={t.passwordPlaceholder}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      className="reveal"
                      type="button"
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                          strokeLinejoin="round">
                          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                          <circle cx="12" cy="12" r="3" />
                          <path d="m4 20 16-16" />
                        </svg>
                      ) : (
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                          strokeLinejoin="round">
                          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Ligne "Se souvenir de moi" + "Mot de passe oublié" */}
                <div className="row">
                  <label className="check">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    {t.rememberMe}
                  </label>
                  <a className="link" href="/forgot-password">
                    {t.forgotPassword}
                  </a>
                </div>

                {/* Bouton de soumission */}
                <button
                  className="btn btn-block"
                  id="signin-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <svg className="spinner" width="18" height="18" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="2.4"
                        strokeLinecap="round" aria-hidden="true">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                      {t.signingIn}
                    </>
                  ) : (
                    <>
                      {t.signInButton}
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2.1" strokeLinecap="round"
                        strokeLinejoin="round">
                        <path d="M4.5 12h15" />
                        <path d="m13.5 6 6 6-6 6" />
                      </svg>
                    </>
                  )}
                </button>

                {/* Mention sécurité */}
                <p className="secure">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M12 3 5 5.8v5.4c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V5.8Z" />
                    <path d="m9.3 11.8 2 2 3.6-3.8" />
                  </svg>
                  {t.secureAccess}
                </p>
              </form>
            </div>
          </section>

          {/* Colonne nuage avec yeux */}
          <section className="art-col">
            <div className="mascot" style={{ width: "520px", aspectRatio: "1.36678" }}>
              <img src={nuageImg} alt="Nuage ICOS NET" draggable="false" />
              {/* Yeux positionnés sur le nuage (mêmes valeurs que ton HTML) */}
              <div className="eye" style={{ left: "31.769%", top: "42.928%", width: "11.191%", height: "14.803%" }}>
                <div className="pupil cloud-pupil" />
              </div>
              <div className="eye" style={{ left: "58.845%", top: "42.763%", width: "11.312%", height: "14.967%" }}>
                <div className="pupil cloud-pupil" />
              </div>
            </div>
            <div className="shadow-pad" />
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}