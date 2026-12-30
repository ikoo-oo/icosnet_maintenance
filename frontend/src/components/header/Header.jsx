import "./Header.css";
import logoIcosnet from "../../assets/icosnetlogo.png";
import { useLanguage } from "../../context/LanguageContext";


const SUPPORT_HREF = "#aide";

export default function Header({ navItems = [], user = null, label }) {
  const { lang, setLang, t, isRtl } = useLanguage();

  return (
    <header className="app-header" dir={isRtl ? "rtl" : "ltr"}>
      {/* <a href="#contenu" className="skip-link">Aller au contenu</a> */}

      <div className="app-header__inner">
        <a className="app-header__brand" href="/portal" aria-label={`${t.headerLabel}`}>
          <img className="app-header__logo" src={logoIcosnet} alt="ICOS NET" />
          <span className="app-header__label">{label || t.headerLabel}</span>
          <span className="app-header__city">{lang === "ar" ? "الجزائر" : lang === "en" ? "Algiers" : "Alger"}</span>
        </a>

        {navItems.length > 0 && (
          <nav className="app-header__nav" aria-label="Navigation principale">
            <ul>
              {navItems.map((item) => (
                <li key={item.to}>
                  <a href={item.to} className={item.active ? "is-active" : ""}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="app-header__actions">
          {/* Sélecteur de langue */}
          <select
            className="lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            aria-label="Choisir la langue"
          >
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="ar">AR</option>
          </select>

          <a className="app-header__help" href={SUPPORT_HREF}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                 strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
              <path d="M12 17h.01" />
            </svg>
            {t.helpBtn}
          </a>

          {user && (
            <span className="app-header__user" title={`${user.first_name} ${user.last_name}`}>
              {user.first_name?.[0]}{user.last_name?.[0]}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}