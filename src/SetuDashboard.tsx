import { useState } from "react";
import { DashboardView } from "./App";
import VideoTranslator from "./VideoTranslator";

type SetuDashboardProps = {
  onBack: () => void;
};

function SetuDashboard({ onBack }: SetuDashboardProps) {
  const [view, setView] = useState<"camera" | "video">("camera");

  return (
    <div>
      <div className="mode-switch">
        <button
          className={view === "camera" ? "mode-button active" : "mode-button"}
          onClick={() => setView("camera")}
          type="button"
        >
          Live camera
        </button>
        <button
          className={view === "video" ? "mode-button active" : "mode-button"}
          onClick={() => setView("video")}
          type="button"
        >
          Upload video
        </button>
      </div>

      {view === "video" ? (
        <VideoTranslator onBack={onBack} />
      ) : (
        <DashboardView onBack={onBack} />
      )}
    </div>
  );
}

export default SetuDashboard;
