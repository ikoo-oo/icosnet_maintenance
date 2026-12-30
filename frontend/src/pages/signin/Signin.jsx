import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import robot from "../../assets/robot-atelier.jpg";
import "../../assets/art.css";
import "./Signin.css";
import { loginUser } from "../../api/auth";

export default function SignIn() {
  const { t, isRtl } = useLanguage();
  const navigate = useNavigate();

  // States for the form
  const [username, setUsername] = useState(""); 
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Informations envoyées par Django (le serveur fait autorité)
  const [attempts, setAttempts] = useState(null); // { username, remaining }
  const [lock, setLock] = useState(null); // { username, until }
  const [now, setNow] = useState(() => Date.now());

  const account = username.trim(); // Django ignore aussi les espaces autour
  const retryAfter =
    lock && lock.username === account
      ? Math.max(0, Math.ceil((lock.until - now) / 1000))
      : 0;
  const isLocked = retryAfter > 0;
  const isFormValid = account !== "" && password.trim() !== "";
  const canSubmit = isFormValid && !loading && !isLocked;

  // Compte à rebours, puis réactivation du bouton
  useEffect(() => {
    if (!lock) return undefined;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= lock.until) {
        setLock(null);
        setAttempts(null);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lock]);


  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setAttempts(null);
    setLoading(true);

    try {
      const data = await loginUser(account, password);

      // La redirection n'a lieu qu'APRÈS la réponse de Django
      navigate(
        data.user.must_change_password ? "/changepassword" : "/dashboard",
        { replace: true }
      );
    } catch (err) {
      const info = err.data;

      if (info?.code === "account_locked" && info.retry_after > 0) {
        const current = Date.now();
        setNow(current);
        setLock({ username: account, until: current + info.retry_after * 1000 });
      } else {
        setError(err.message);
        if (Number.isInteger(info?.attempts_remaining)) {
          setAttempts({ username: account, remaining: info.attempts_remaining });
        }
      }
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
                {isLocked ? (
                  <div className="alert alert-error">
                    <span role="alert">Trop de tentatives incorrectes. Connexion bloquée.</span>{" "}
                    <span>Réessayez dans {retryAfter} s.</span>
                  </div>
                ) : (
                  error && (
                    <div className="alert alert-error" role="alert">
                      {error}
                      {attempts && attempts.username === account && (
                        <> Tentatives restantes : {attempts.remaining}.</>
                      )}
                    </div>
                  )
                )}

                {/* USERNAME Field */}
                <div className="field">
                  <label htmlFor="username">{t.usernameLabel}</label>
                  <div className="control">
                    <span className="lead">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                      </svg>
                    </span>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      required
                      placeholder={t.usernamePlaceholder}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="field">
                  <label htmlFor="password">{t.passwordLabel}</label>
                  <div className="control">
                    <span className="lead">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      className="reveal"
                      type="button"
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/>
                        {showPassword && <path d="M4 20 20 4"/>}
                      </svg>
                    </button>
                  </div>
                </div>

                <button className="btn btn-block" type="submit" disabled={!canSubmit}>
                  {loading ? "Connexion..." : t.signInButton}
                </button>
              </form>
            </div>
          </section>


          {/* Colonne nuage avec yeux */}
          <section className="art-col">
            <div className="art">
              <img src={robot} alt="Robot ICOSNET réparant un ordinateur" />
              <span className="glow" style={{ left: "56%", top: "30.5%" }} />
              <span className="glow" style={{ left: "64.5%", top: "29.5%" }} />
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}