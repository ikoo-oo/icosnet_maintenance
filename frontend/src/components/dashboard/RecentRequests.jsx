/**
 * Associe un libellé de statut (peu importe sa forme exacte :
 * "VALIDEE", "Validée", "En cours"…) à une tonalité de chip.
 * Ordre volontaire : refus d'abord, puis terminé/validé,
 * puis en cours, puis tout ce qui attend une action.
 */
function statusTone(status = "") {
  const s = status.toLowerCase();

  if (/(refus|retard|rejet)/.test(s)) return "refuse";
  if (/(valid|termin|clôtur|clotur|accept)/.test(s)) return "ok";
  if (/(cours|exécution|execution)/.test(s)) return "info";
  if (/(attente|soumis|brouillon|préparation|preparation|affect|plan|faire)/.test(s)) return "wait";

  return "neutral";
}

export default function RecentRequests({ title, requests = [] }) {
  return (
    <section className="dashboard__card" id="demandes">
      <h2>{title}</h2>

      {requests.length === 0 ? (
        <p className="dashboard__empty">Aucune demande à afficher.</p>
      ) : (
        <div className="dashboard__scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Référence</th>
                <th scope="col">Objet</th>
                <th scope="col">Statut</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td className="dashboard__mono">{request.reference}</td>
                  <td>{request.title}</td>
                  <td>
                    <span className={`dashboard__chip dashboard__chip--${statusTone(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="dashboard__mono">{request.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
