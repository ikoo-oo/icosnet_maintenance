const TONES = new Set(["wait", "info", "ok", "refuse", "neutral"]);

/**
 * Carte de chiffre clé. `tone` colore le point et le liseré
 * supérieur (wait = ambre, info = bleu, ok = vert, refuse = rouge).
 * Aucune tonalité = neutre. `hint` (facultatif) affiche une petite
 * mention sous la valeur — alimentée uniquement avec des données
 * réelles, jamais décorative.
 */
export default function StatCard({ label, value = "—", tone = "neutral", hint }) {
  const modifier = TONES.has(tone) ? ` dashboard__stat--${tone}` : "";

  return (
    <li className={`dashboard__stat${modifier}`}>
      <span className="dashboard__stat-label">
        <i className="dashboard__dot" aria-hidden="true" />
        {label}
      </span>
      <strong>{value}</strong>
      {hint && <span className="dashboard__stat-hint">{hint}</span>}
    </li>
  );
}
