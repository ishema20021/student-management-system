import PortalShell from "../../components/PortalShell";

export default function StudentDashboardLayout({ children }) {
  return <PortalShell role="student">{children}</PortalShell>;
}
