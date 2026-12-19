import { useState } from "react";
import { DashboardView } from "./App";
import VideoTranslator from "./VideoTranslator";

function SetuDashboard({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<"camera" | "video">("camera");

  if (view === "video") {
    return (
      <div>
        <div className="mode-switch">
          <button className="mode-button" onClick={() => setView("camera")}>Live camera</button>
          <button className="mode-button active" onClick={() => setView("video")}>Upload video</button>
        </div>
        <VideoTranslator onBack={onBack} />
      </div>
    );
  }

  return (
    <div>
      <div className="mode-switch">
        <button className="mode-button active" onClick={() => setView("camera")}>Live camera</button>
        <button className="mode-button" onClick={() => setView("video")}>Upload video</button>
      </div>
      <DashboardView onBack={onBack} />
    </div>
  );
}

export default SetuDashboard;
