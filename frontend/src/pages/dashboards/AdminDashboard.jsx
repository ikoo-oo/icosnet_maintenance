import { useCallback, useEffect, useState } from "react";
import { getStoredUser } from "../../components/auth/session";
import {
  createUser,
  getSummary,
  getUsers,
  updateUser,
} from "../../api/dashboard";
import robot from "../../assets/robot-admin.jpg";
import "../../assets/art.css";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import EquipmentPanel from "../../components/dashboard/EquipmentPanel";

const LINKS = [
  { href: "#contenu", label: "Vue d’ensemble", icon: "grid" },
  { href: "#nouveau", label: "Nouveau compte", icon: "filePlus" },
  { href: "#utilisateurs", label: "Gestion des employés", icon: "users" },
  { href: "#Equipments", label: "Équipements", icon: "server" },
  { href: "#types", label: "Types d’équipement", icon: "gear" },
];

const EMPTY = {
  username: "",
  email: "",
  first_name: "",
  last_name: "",
  departement: "",
  can_be_pilote: false,
  can_be_valideur: false,
  can_be_executant: false,
};

const FIELDS = [
  ["username", "Identifiant", "text", true],
  ["email", "E-mail", "email", true],
  ["first_name", "Prénom", "text", false],
  ["last_name", "Nom", "text", false],
  ["departement", "Département", "text", false],
];

function formatUpdatedAt(date = new Date()) {
  const now = new Date();
  const time = date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return date.toDateString() === now.toDateString()
    ? `aujourd’hui, ${time}`
    : `${date.toLocaleDateString("fr-FR")} ${time}`;
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [updatedAt, setUpdatedAt] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const me = getStoredUser();
  const [hash, setHash] = useState(window.location.hash);
  const showEquipment = ["#Equipments", "#types"].includes(hash);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // La section visée n'existe qu'après le changement de vue
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  const [editingId, setEditingId] = useState(null); // null = création

  const load = useCallback(async () => {
    try {
      const [counts, list] = await Promise.all([getSummary(), getUsers(page)]);
      setSummary(counts);
      setUsers(list.results);
      setHasNext(Boolean(list.next));
      setUpdatedAt(formatUpdatedAt());
    } catch (err) {
      setError(err.message);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (action, success) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (user) => {
    setEditingId(user.id);
    setForm(
      Object.fromEntries(
        Object.keys(EMPTY).map((key) => [key, user[key] ?? EMPTY[key]]),
      ),
    );
    setError("");
    setMessage("");
    document.getElementById("nouveau")?.scrollIntoView({ behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const ok = await run(
      () => (editingId ? updateUser(editingId, form) : createUser(form)),
      editingId
        ? "Compte modifié. Les nouvelle identifiants ont été envoyés par e-mail."
        : "Compte créé. Les identifiants ont été envoyés par e-mail.",
    );
    if (ok) cancelEdit();
  };

  const change = (name) => (event) =>
    setForm({ ...form, [name]: event.target.value });
  const toggle = (name) => (event) =>
    setForm({ ...form, [name]: event.target.checked });
  const roles = summary?.roles ?? [];

  return (
    <DashboardLayout
      section="Tableau de bord admin"
      subtitle="Gestion et supervision du portail ICOSNET"
      links={LINKS}
      updatedAt={updatedAt}
    >
      {showEquipment ? (
        <EquipmentPanel />
      ) : (
        <>
          {error && (
            <p className="dashboard__error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="dashboard__success" role="status">
              {message}
            </p>
          )}

          {summary && (
            <ul className="dashboard__stats">
              {[
                ["Comptes", summary.total, "neutral"],
                ["Actifs", summary.active, "ok"],
                ["Désactivés", summary.inactive, "refuse"],
                ...roles.map((role) => [role.label, role.count, "info"]),
              ].map(([label, value, tone]) => (
                <StatCard key={label} label={label} value={value} tone={tone} />
              ))}
            </ul>
          )}

          <div className="dashboard__columns">
            <div className="dashboard__col-main">
              <section
                className="dashboard__card dashboard__card--primary"
                id="nouveau"
              >
                <h2>{editingId ? "Modifier le compte" : "Nouveau compte"}</h2>
                <form className="dashboard__form" onSubmit={handleSubmit}>
                  {FIELDS.map(([name, label, type, required]) => (
                    <label key={name}>
                      {label}
                      <input
                        type={type}
                        required={required}
                        value={form[name]}
                        onChange={change(name)}
                      />
                    </label>
                  ))}
                  <div
                    className="dashboard__checks"
                    role="group"
                    aria-label="Habilitations"
                  >
                    {roles.map((role) => (
                      <label key={role.value}>
                        <input
                          type="checkbox"
                          checked={form[role.value]}
                          onChange={toggle(role.value)}
                        />
                        {role.label}
                      </label>
                    ))}
                  </div>
                  <button type="submit" disabled={busy}>
                    {editingId ? "Enregistrer" : "Créer le compte"}
                  </button>
                  {editingId && (
                    <button type="button" disabled={busy} onClick={cancelEdit}>
                      Annuler
                    </button>
                  )}
                </form>
              </section>

              <section className="dashboard__card" id="utilisateurs">
                <h2>Utilisateurs</h2>
                <div className="dashboard__scroll">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Identifiant</th>
                        <th scope="col">E-mail</th>
                        <th scope="col">Habilitations</th>
                        <th scope="col">État</th>
                        <th scope="col">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id}>
                          <td>{user.username}</td>
                          <td>{user.email}</td>
                          <td>
                            <div
                              className="dashboard__checks"
                              role="group"
                              aria-label={`Habilitations de ${user.username}`}
                            >
                              {roles.map((role) => (
                                <label key={role.value}>
                                  <input
                                    type="checkbox"
                                    checked={Boolean(user[role.value])}
                                    disabled={busy}
                                    onChange={(event) =>
                                      run(
                                        () =>
                                          updateUser(user.id, {
                                            [role.value]: event.target.checked,
                                          }),
                                        "Habilitations mises à jour.",
                                      )
                                    }
                                  />
                                  {role.label}
                                </label>
                              ))}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`dashboard__chip dashboard__chip--${user.is_active ? "ok" : "off"}`}
                            >
                              {user.is_active ? "Actif" : "Désactivé"}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => startEdit(user)}
                            >
                              Modifier
                            </button>{" "}
                            <button
                              type="button"
                              className={
                                user.is_active
                                  ? "dashboard__action--danger"
                                  : undefined
                              }
                              disabled={busy || user.id === me?.id}
                              onClick={() =>
                                run(
                                  () =>
                                    updateUser(user.id, {
                                      is_active: !user.is_active,
                                    }),
                                  "Compte mis à jour.",
                                )
                              }
                            >
                              {user.is_active ? "Désactiver" : "Activer"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="dashboard__pages">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Précédent
                  </button>
                  <span>Page {page}</span>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => setPage(page + 1)}
                  >
                    Suivant
                  </button>
                </div>
              </section>
            </div>

            <aside className="dashboard__col-rail">
              <div className="dashboard__art art" style={{ "--w": "300px" }}>
                <img src={robot} alt="" />
              </div>
            </aside>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
