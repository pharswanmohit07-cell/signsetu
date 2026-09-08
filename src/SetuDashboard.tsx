import { DashboardView } from "./App";

function SetuDashboard({ onBack }: { onBack: () => void }) {
  return <DashboardView onBack={onBack} />;
}

export default SetuDashboard;