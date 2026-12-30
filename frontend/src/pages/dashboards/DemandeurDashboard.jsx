import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import RecentRequests from "../../components/dashboard/RecentRequests";

const LINKS = [
  { href: "#contenu", label: "Vue d’ensemble", icon: "grid" },
  { href: "#demandes", label: "Mes demandes", icon: "filePlus" },
];

export default function DemandeurDashboard() {
  return (
    <DashboardLayout
      section="Espace demandeur"
      subtitle="Suivi de vos demandes de maintenance"
      links={LINKS}
    >
      <ul className="dashboard__stats">
        <StatCard label="En attente" tone="wait" />
        <StatCard label="En cours" tone="info" />
        <StatCard label="Terminées" tone="ok" />
      </ul>
      <RecentRequests title="Mes demandes" />
    </DashboardLayout>
  );
}
