import "./Footer.css";
import logoIcosnet from "../../assets/icosnetlogo.png";
import { useLanguage } from "../../context/LanguageContext";

const SUPPORT_HREF = "#aide";

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="app-footer__inner">
        <div className="app-footer__brand">
          <img className="app-footer__logo" src={logoIcosnet} alt="ICOS NET" />
          <p className="app-footer__note">{t.footerNote}</p>
        </div>

        <nav className="app-footer__links" aria-label="Liens de support">
          <a href={SUPPORT_HREF}>{t.footerSupport}</a>
          <a href={SUPPORT_HREF}>{t.footerFaq}</a>
        </nav>

        <div className="app-footer__meta">
          <span className="app-footer__version">v1.0.0</span>
          <span className="app-footer__copy">
            {t.footerCopy.replace("{year}", year)}
          </span>
        </div>
      </div>
    </footer>
  );
}
