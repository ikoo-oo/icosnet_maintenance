import { useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ChangePassword.css";
import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import { changePassword } from "../../api/auth";

const EMPTY_FORM = {
  currentPassword: "",
  newPassword: "",
  confirmation: "",
};

const FIELDS = [
  { name: "currentPassword", label: "Mot de passe actuel", autoComplete: "current-password" },
  { name: "newPassword", label: "Nouveau mot de passe", autoComplete: "new-password" },
  { name: "confirmation", label: "Confirmer le nouveau mot de passe", autoComplete: "new-password" },
];

function validate({ currentPassword, newPassword, confirmation }) {
  const errors = {};

  if (!currentPassword.trim()) {
    errors.currentPassword = "Saisissez votre mot de passe actuel.";
  }

  if (!newPassword.trim()) {
    errors.newPassword = "Saisissez un nouveau mot de passe.";
  } else if (currentPassword === newPassword) {
    errors.newPassword = "Le nouveau mot de passe doit être différent de l'ancien.";
  }

  if (!confirmation.trim()) {
    errors.confirmation = "Confirmez le nouveau mot de passe.";
  } else if (confirmation !== newPassword) {
    errors.confirmation = "Les deux mots de passe ne correspondent pas.";
  }

  return errors;
}

export default function ChangePassword() {
  const id = useId();
  const navigate = useNavigate();
  const sending = useRef(false); // bloque un double envoi

  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending.current) return;

    setError("");
    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    sending.current = true;
    setIsSubmitting(true);

    try {
      await changePassword(form.currentPassword, form.newPassword);
      // Redirection uniquement après confirmation du backend
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err?.message || "La modification a échoué. Réessayez.");
    } finally {
      sending.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="password-page">
    <Header />
    <main>
    <section className="change-password" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Modifier le mot de passe</h2>

      <form className="change-password__form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="change-password__error" role="alert">{error}</p>
        )}

        {FIELDS.map(({ name, label, autoComplete }) => (
          <div className="change-password__field" key={name}>
            <label htmlFor={`${id}-${name}`}>{label}</label>
            <input
              id={`${id}-${name}`}
              name={name}
              type="password"
              autoComplete={autoComplete}
              value={form[name]}
              onChange={handleChange}
              disabled={isSubmitting}
              required
              aria-invalid={Boolean(fieldErrors[name])}
              aria-describedby={fieldErrors[name] ? `${id}-${name}-error` : undefined}
            />
            {fieldErrors[name] && (
              <p id={`${id}-${name}-error`} className="change-password__error" role="alert">
                {fieldErrors[name]}
              </p>
            )}
          </div>
        ))}

        <div className="change-password__actions">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Modification..." : "Modifier le mot de passe"}
          </button>
        </div>
      </form>
    </section>
    </main>
    <Footer />
    </div>
  );
}