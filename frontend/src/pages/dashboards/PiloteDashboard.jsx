import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import RecentRequests from "../../components/dashboard/RecentRequests";

const LINKS = [
  { href: "#contenu", label: "Vue d’ensemble", icon: "grid" },
  { href: "#demandes", label: "Demandes à affecter", icon: "route" },
];

export default function PiloteDashboard() {
  return (
    <DashboardLayout
      section="Espace pilote"
      subtitle="Pilotage des interventions"
      links={LINKS}
    >
      <ul className="dashboard__stats">
        <StatCard label="À affecter" tone="wait" />
        <StatCard label="En cours" tone="info" />
        <StatCard label="En retard" tone="refuse" />
      </ul>
      <RecentRequests title="Demandes à affecter" />
    </DashboardLayout>
  );
}
