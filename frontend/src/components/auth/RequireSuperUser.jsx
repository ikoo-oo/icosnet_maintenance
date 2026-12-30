import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";

import { getSummary } from "../../api/dashboard";
import { getStoredUser } from "./session";

export default function RequireSuperUser({ children }) {
  const [state, setState] = useState({ status: "checking" });

  const user = getStoredUser();

  useEffect(() => {
    let cancelled = false;

    getSummary()
      .then(() => {
        if (!cancelled) {
          setState({ status: "allowed" });
        }
      })
      .catch((error) => {
        if (cancelled) return;

        const status =
          error.status === 401
            ? "anonymous"
            : error.status === 403
              ? "denied"
              : "error";

        setState({ status, message: error.message });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!user) {
    return <Navigate to="/connexion" replace />;
  }

  if (user.must_change_password) {
    return <Navigate to="/changepassword" replace />;
  }

  if (state.status === "checking") {
    return <p role="status">Vérification des droits...</p>;
  }

  if (state.status === "anonymous") {
    return <Navigate to="/connexion" replace />;
  }

  if (state.status === "allowed") {
    return children;
  }

  return (
    <main role="alert" style={{ padding: 32, textAlign: "center" }}>
      <h1>
        {state.status === "denied" ? "Accès refusé" : "Erreur"}
      </h1>

      <p>{state.message}</p>

      <Link to="/portal">Retour au portail</Link>
    </main>
  );
}