import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import RecentRequests from "../../components/dashboard/RecentRequests";

const LINKS = [
  { href: "#contenu", label: "Vue d’ensemble", icon: "grid" },
  { href: "#demandes", label: "Demandes à valider", icon: "checkCircle" },
];

export default function ValideurDashboard() {
  return (
    <DashboardLayout
      section="Espace validateur"
      subtitle="Validation des demandes"
      links={LINKS}
    >
      <ul className="dashboard__stats">
        <StatCard label="À valider" tone="wait" />
        <StatCard label="Validées" tone="ok" />
        <StatCard label="Refusées" tone="refuse" />
      </ul>
      <RecentRequests title="Demandes à valider" />
    </DashboardLayout>
  );
}
