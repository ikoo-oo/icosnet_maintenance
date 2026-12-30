import { Navigate } from "react-router-dom";

import DemandeurDashboard from "../pages/dashboards/DemandeurDashboard";
import PiloteDashboard from "../pages/dashboards/PiloteDashboard";
import ValideurDashboard from "../pages/dashboards/ValideurDashboard";
import ExecutantDashboard from "../pages/dashboards/ExecutantDashboard";

import { getStoredUser } from "../components/auth/session";

export default function DashboardRouter() {
  const user = getStoredUser();

  // 1. Vérifier si l'utilisateur est connecté
  if (!user) {
    return <Navigate to="/connexion" replace />;
  }

  // 2. Vérifier si le changement de mot de passe est obligatoire
  if (user.must_change_password) {
    return <Navigate to="/changepassword" replace />;
  }

  if (user.is_superuser) {
    return <Navigate to="/admindashboard" replace />;
  }


  const peutPiloter = user.can_be_pilote === true || user.role === "PILOTE";
  const peutValider = user.can_be_valideur === true || user.role === "VALIDEUR";
  const peutExécuter = user.can_be_executant === true || user.role === "EXECUTANT";


  if (peutPiloter) {
    return <PiloteDashboard />;
  }

  if (peutValider) {
    return <ValideurDashboard />;
  }

  if (peutExécuter) {
    return <ExecutantDashboard />;
  }

  
  return <DemandeurDashboard />;
}
