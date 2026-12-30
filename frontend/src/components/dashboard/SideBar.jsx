import { useState } from "react";

/* Jeu d'icônes filaires (18 px, currentColor) — aucun composant
   externe. Les entrées non utilisées aujourd'hui (server, ticket,
   shield, chart, gear) correspondent aux sections prévues par la
   maquette ; elles sont prêtes si ces routes apparaissent. */
const PATHS = {
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19c.6-3 2.8-4.7 5.5-4.7s4.9 1.7 5.5 4.7" />
      <path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8" />
      <path d="M16.5 14.6c2 .5 3.4 2 3.9 4.4" />
    </>
  ),
  server: (
    <>
      <rect x="4" y="5" width="16" height="6" rx="1.5" />
      <rect x="4" y="13" width="16" height="6" rx="1.5" />
      <path d="M7.5 8h.01M7.5 16h.01" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5v2a1.8 1.8 0 0 0 0 3.5v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 15.5v-2a1.8 1.8 0 0 0 0-3.5z" />
      <path d="M13 7v10" strokeDasharray="2 2.4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 4l7 2.5v5c0 4.2-2.9 7.2-7 8.5-4.1-1.3-7-4.3-7-8.5v-5z" />
      <path d="M9.2 11.8l2 2 3.6-3.8" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19h16" />
      <path d="M7 19v-6M12 19V6M17 19v-9" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4v2.2M12 17.8V20M4 12h2.2M17.8 12H20M6.3 6.3l1.6 1.6M16.1 16.1l1.6 1.6M17.7 6.3l-1.6 1.6M7.9 16.1l-1.6 1.6" />
    </>
  ),
  filePlus: (
    <>
      <path d="M6.5 3.5h7L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5z" />
      <path d="M13 3.5V8H18" />
      <path d="M12 11.5v5M9.5 14h5" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="6" r="2" />
      <path d="M8 18h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7" />
    </>
  ),
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M8.8 12.2l2.2 2.2 4.2-4.6" />
    </>
  ),
  clipboard: (
    <>
      <rect x="6" y="5" width="12" height="16" rx="1.5" />
      <path d="M9 5a3 3 0 0 1 6 0" />
      <path d="M9.5 13l1.8 1.8 3.4-3.6" />
    </>
  ),
};

function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name] ?? null}
    </svg>
  );
}

/**
 * Navigation latérale. Les liens acceptent une clé d'icône
 * (`icon: "grid"`, "users", "filePlus", "route", "checkCircle",
 * "clipboard"…). Le premier lien est actif par défaut ; le clic
 * met à jour l'état (ancres de page, pas de routes).
 */
export default function Sidebar({ links }) {
  const [active, setActive] = useState(links[0]?.href);

  return (
    <nav className="dashboard__side" aria-label="Sections">
      <ul className="dashboard__nav">
        {links.map(({ href, label, icon }) => (
          <li key={href}>
            <a
              href={href}
              className={active === href ? "is-active" : undefined}
              aria-current={active === href ? "location" : undefined}
              onClick={() => setActive(href)}
            >
              <span className="dashboard__nav-icon">
                {icon ? <Icon name={icon} /> : null}
              </span>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
