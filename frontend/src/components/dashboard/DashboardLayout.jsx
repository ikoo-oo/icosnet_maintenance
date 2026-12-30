import Topbar from "./Topbar";
import Sidebar from "./SideBar";
import { getStoredUser } from "../auth/session";
import "./Dashboard.css";
import "./AdminDashboard.css";
import Footer from "../footer/Footer"

/**
 * Coque commune : barre supérieure + navigation + contenu + pied
 * de page. `section` nomme l'espace dans la barre supérieure
 * (« TABLEAU DE BORD ADMIN »…), `updatedAt` affiche l'heure réelle
 * du dernier chargement de données quand la page en dispose.
 */
export default function DashboardLayout({ section, subtitle, links, updatedAt, children }) {
  const user = getStoredUser();

  return (
    <div className="dashboard">
      <Topbar section={section} />

      <div className="dashboard__shell">
        <Sidebar links={links} />

        <main className="dashboard__main" id="contenu">
          <header className="dashboard__welcome">
            <div>
              <h1>Bonjour, {user?.username}</h1>
              <p>{subtitle}</p>
            </div>
            {updatedAt && (
              <p className="dashboard__updated">
                <span className="dashboard__updated-dot" aria-hidden="true" />
                Dernière mise à jour : {updatedAt}
              </p>
            )}
          </header>

          {children}
        </main>
      </div>

      <Footer/>
    </div>
  );
}
