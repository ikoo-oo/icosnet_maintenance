import { useCallback, useEffect, useState } from "react";
import {
  archiveEquipment,
  getEquipments,
  getTypes,
  saveEquipment,
  saveType,
} from "../../api/dashboard";

const EQUIPMENT = { nom: "", type: "", emplacement: "", description: "" };
const TYPE = { libelle: "", categorie: "HARD", description: "" };

const pick = (empty, item) =>
  Object.fromEntries(
    Object.keys(empty).map((key) => [key, item[key] ?? empty[key]]),
  );

export default function EquipmentPanel() {
  const [items, setItems] = useState([]);
  const [types, setTypes] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [search, setSearch] = useState("");
  const [archives, setArchives] = useState(false);
  const [form, setForm] = useState(EQUIPMENT);
  const [editing, setEditing] = useState(null);
  const [typeForm, setTypeForm] = useState(TYPE);
  const [editingType, setEditingType] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const [list, allTypes] = await Promise.all([
        getEquipments({ page, search, archives }),
        getTypes(),
      ]);
      setItems(list.results);
      setHasNext(Boolean(list.next));
      setTypes(allTypes);
    } catch (err) {
      setError(err.message);
    }
  }, [page, search, archives]);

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

  const resetEquipment = () => {
    setEditing(null);
    setForm(EQUIPMENT);
  };
  const resetType = () => {
    setEditingType(null);
    setTypeForm(TYPE);
  };

  const submitEquipment = async (event) => {
    event.preventDefault();
    const ok = await run(
      () => saveEquipment(editing, form),
      editing ? "Équipement modifié." : "Équipement ajouté.",
    );
    if (ok) resetEquipment();
  };

  const submitType = async (event) => {
    event.preventDefault();
    const ok = await run(
      () => saveType(editingType, typeForm),
      editingType ? "Type modifié." : "Type ajouté.",
    );
    if (ok) resetType();
  };

  const archive = async (item) => {
    if (!window.confirm(`Archiver « ${item.nom} » ?`)) return;
    await run(async () => {
      try {
        await archiveEquipment(item.id);
      } catch (err) {
        // 409 : maintenance en cours, une seconde confirmation est exigée
        if (err.status !== 409 || !window.confirm(err.message)) throw err;
        await archiveEquipment(item.id, true);
      }
    }, "Équipement archivé.");
  };

  const change = (setter, values) => (event) =>
    setter({ ...values, [event.target.name]: event.target.value });
  const onEquipment = change(setForm, form);
  const onType = change(setTypeForm, typeForm);

  return (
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

      <section className="dashboard__card" id="Equipments">
        <h2>{editing ? "Modifier l’équipement" : "Nouvel équipement"}</h2>
        <form className="dashboard__form" onSubmit={submitEquipment}>
          <label>
            Nom
            <input
              name="nom"
              required
              value={form.nom}
              onChange={onEquipment}
            />
          </label>
          <label>
            Type
            <select
              name="type"
              required
              value={form.type}
              onChange={onEquipment}
            >
              <option value="">Choisir un type</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.libelle} ({t.categorie})
                </option>
              ))}
            </select>
          </label>
          <label>
            Emplacement
            <input
              name="emplacement"
              required
              value={form.emplacement}
              onChange={onEquipment}
            />
          </label>
          <label>
            Description
            <input
              name="description"
              value={form.description}
              onChange={onEquipment}
            />
          </label>
          <button type="submit" disabled={busy}>
            {editing ? "Enregistrer" : "Ajouter"}
          </button>
          {editing && (
            <button type="button" onClick={resetEquipment}>
              Annuler
            </button>
          )}
        </form>
      </section>

      <section className="dashboard__card">
        <h2>{archives ? "Équipements archivés" : "Équipements actifs"}</h2>
        <div className="dashboard__form">
          <label>
            Rechercher
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setArchives(!archives);
              setPage(1);
              resetEquipment();
            }}
          >
            {archives ? "Voir les actifs" : "Voir les archives"}
          </button>
        </div>
        {items.length === 0 ? (
          <p className="dashboard__empty">Aucun équipement à afficher.</p>
        ) : (
          <div className="dashboard__scroll">
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Type</th>
                  <th>Emplacement</th>
                  {!archives && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.nom}</td>
                    <td>
                      {item.type_libelle} ({item.categorie})
                    </td>
                    <td>{item.emplacement}</td>
                    {!archives && (
                      <td>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditing(item.id);
                            setForm(pick(EQUIPMENT, item));
                          }}
                        >
                          Modifier
                        </button>{" "}
                        <button
                          type="button"
                          className="dashboard__action--danger"
                          disabled={busy}
                          onClick={() => archive(item)}
                        >
                          Archiver
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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

      <section className="dashboard__card" id="types">
        <h2>{editingType ? "Modifier le type" : "Types d’équipement"}</h2>
        <form className="dashboard__form" onSubmit={submitType}>
          <label>
            Libellé
            <input
              name="libelle"
              required
              value={typeForm.libelle}
              onChange={onType}
            />
          </label>
          <label>
            Catégorie
            <select
              name="categorie"
              value={typeForm.categorie}
              onChange={onType}
            >
              <option value="HARD">Hard</option>
              <option value="SOFT">Soft</option>
            </select>
          </label>
          <label>
            Description
            <input
              name="description"
              value={typeForm.description}
              onChange={onType}
            />
          </label>
          <button type="submit" disabled={busy}>
            {editingType ? "Enregistrer" : "Ajouter le type"}
          </button>
          {editingType && (
            <button type="button" onClick={resetType}>
              Annuler
            </button>
          )}
        </form>
        <div className="dashboard__scroll">
          <table>
            <thead>
              <tr>
                <th>Libellé</th>
                <th>Catégorie</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t.id}>
                  <td>{t.libelle}</td>
                  <td>{t.categorie}</td>
                  <td>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setEditingType(t.id);
                        setTypeForm(pick(TYPE, t));
                      }}
                    >
                      Modifier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
