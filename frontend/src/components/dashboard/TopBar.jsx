import { useNavigate } from "react-router-dom";
import { getStoredUser } from "../auth/session";
import logo from "../../assets/icosnetlogo.png";

/**
 * Barre supérieure : marque, contexte de page (« TABLEAU DE BORD
 * ADMIN | ALGER »), session et déconnexion — les seuls éléments
 * réellement fonctionnels de la maquette.
 */
export default function Topbar({ section }) {
  const navigate = useNavigate();
  const user = getStoredUser();
  const initials = (user?.username ?? "?").slice(0, 2).toUpperCase();

  const logout = () => {
    ["access_token", "refresh_token", "user"].forEach((key) => localStorage.removeItem(key));
    navigate("/connexion", { replace: true });
  };

  return (
    <header className="topbar">
      <img className="topbar__logo" src={logo} alt="ICOSNET" />

      <div className="topbar__context">
        <span className="topbar__section">{section}</span>
        <span className="topbar__sep" aria-hidden="true">|</span>
        <span className="topbar__site">ALGER</span>
      </div>

      <div className="topbar__spacer" />

      <div className="topbar__user">
        <span className="topbar__avatar" aria-hidden="true">{initials}</span>
        <span className="topbar__user-meta">
          <span className="topbar__user-name">{user?.username}</span>
          <span className="topbar__user-org">ICOSNET</span>
        </span>
      </div>

      <button type="button" className="topbar__logout" onClick={logout}>
        Se déconnecter
      </button>
    </header>
  );
}
