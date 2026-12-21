import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import "./SignIn.css";
import cloud from "../assets/cloud.png";

export default function SignIn() {
  const { t, isRtl } = useLanguage();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  
  // ⬇️ NOUVEAU : États pour gérer le chargement et les erreurs
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ... (ton useEffect pour les yeux du nuage reste identique) ...

  // ⬇️ NOUVEAU : La vraie logique de connexion
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Récupérer les données du formulaire
    const formData = new FormData(e.target);
    const credentials = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    try {
      // ⚠️ Remplace par l'URL réelle de ton API Django
      const response = await fetch("http://localhost:8000/api/auth/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ Succès : On sauvegarde le token et on redirige
        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
        localStorage.setItem("user_role", data.user.role); // Si ton API renvoie le rôle
        
        navigate("/dashboard"); // Redirection vers le tableau de bord
      } else {
        // ❌ Erreur venant de Django (ex: identifiants incorrects)
        setError(data.detail || data.non_field_errors || "Erreur de connexion.");
      }
    } catch {
      // ❌ Erreur réseau (Django n'est pas lancé, ou problème d'URL)
      setError("Impossible de contacter le serveur. Vérifiez que Django est lancé.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="stage">
        {/* ... tes SVG décoratifs et le Header ... */}
        
        <Header />

        <main className="wrap" id="contenu" dir={isRtl ? "rtl" : "ltr"}>
          <section className="form-col">
            <div className="card">
              <h2>{t.signInTitle}</h2>
              <p className="lede">{t.signInSubtitle}</p>
              
              {/* ⬇️ Ajout de onsubmit={handleSubmit} */}
              <form onSubmit={handleSubmit} noValidate>
                
                {/* ⬇️ Affichage de l'erreur si Django en renvoie une */}
                {error && (
                  <div style={{ color: "red", marginBottom: "15px", fontSize: "14px", background: "#ffebee", padding: "10px", borderRadius: "8px" }}>
                    {error}
                  </div>
                )}

                <div className="field">
                  <label htmlFor="email">{t.emailLabel}</label>
                  <div className="control">
                    <span className="lead">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <path d="m4 7 8 6 8-6" />
                      </svg>
                    </span>
                    <input id="email" name="email" type="email" autoComplete="username" inputMode="email" required placeholder={t.emailPlaceholder} />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="password">{t.passwordLabel}</label>
                  <div className="control">
                    <span className="lead">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4.5" y="10.5" width="15" height="10" rx="3" />
                        <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
                      </svg>
                    </span>
                    <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder={t.passwordPlaceholder} />
                    <button className="reveal" type="button" aria-label={showPassword ? t.hidePassword : t.showPassword} onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? (
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                          <circle cx="12" cy="12" r="3" />
                          <path d="m4 20 16-16" />
                        </svg>
                      ) : (
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="row">
                  <label className="check">
                    <input type="checkbox" name="remember" />
                    {t.rememberMe}
                  </label>
                  <a className="link" href="#">{t.forgotPassword}</a>
                </div>

                <button className="btn btn-block" id="signin-btn" type="submit" disabled={loading}>
                  {loading ? "Connexion..." : t.signInButton}
                  {!loading && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4.5 12h15" />
                      <path d="m13.5 6 6 6-6 6" />
                    </svg>
                  )}
                </button>

                <p className="secure">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3 5 5.8v5.4c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V5.8Z" />
                    <path d="m9.3 11.8 2 2 3.6-3.8" />
                  </svg>
                  {t.secureAccess}
                </p>
              </form>
            </div>
          </section>

           <section className="art-col">
            <div className="mascot" style={{ width: "520px", aspectRatio: "1.2" }}>
              <img src={cloud} alt="Nuage ICOS NET" draggable="false" />
              {/* Yeux adaptés pour le nuage */}
              <div className="eye" style={{ left: "36%", top: "42%", width: "10%", height: "14%" }}>
                <div className="pupil cloud-pupil" />
              </div>
              <div className="eye" style={{ left: "54%", top: "42%", width: "10%", height: "14%" }}>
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



