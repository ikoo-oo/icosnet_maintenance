import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import RecentRequests from "../../components/dashboard/RecentRequests";

const LINKS = [
  { href: "#contenu", label: "Vue d’ensemble", icon: "grid" },
  { href: "#demandes", label: "Mes interventions", icon: "clipboard" },
];

export default function ExecutantDashboard() {
  return (
    <DashboardLayout
      section="Espace exécutant"
      subtitle="Vos interventions de maintenance"
      links={LINKS}
    >
      <ul className="dashboard__stats">
        <StatCard label="À faire" tone="wait" />
        <StatCard label="En cours" tone="info" />
        <StatCard label="Terminées" tone="ok" />
      </ul>
      <RecentRequests title="Mes interventions" />
    </DashboardLayout>
  );
}
