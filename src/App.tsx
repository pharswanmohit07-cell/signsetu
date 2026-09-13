import { useEffect, useState } from "react";
import "./App.css";
import SetuLanding from "./SetuLanding (1).jsx";
// hi lol
export function DashboardView({ onBack }: { onBack: () => void }) {
  const [prediction, setPrediction] = useState("Waiting...");
  const [confidence, setConfidence] = useState(0);
  const [backendStatus, setBackendStatus] = useState("Connecting...");
  const [mirrorMode, setMirrorMode] = useState(false);

  // Poll prediction metadata from backend
  useEffect(() => {
    const interval = setInterval(() => {
      fetch('http://localhost:5000/prediction')
        .then(res => {
          if (!res.ok) throw new Error("Offline");
          return res.json();
        })
        .then(data => {
          setBackendStatus("Connected");
          setPrediction(data.sign || "Waiting...");
          setConfidence(data.confidence || 0);
        })
        .catch(() => setBackendStatus("Offline"));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  // Send Mirror Toggle command to app.py
  const handleMirrorToggle = () => {
    fetch('http://localhost:5000/toggle_mirror', { method: 'POST' })
      .then(res => res.json())
      .then(data => setMirrorMode(data.mirrorMode))
      .catch(err => console.error("Could not toggle mirror", err));
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <button className="back-button" type="button" onClick={onBack}>
            <span>←</span><span>Back</span>
          </button>
          <div className="brand">
            <div className="logo">S</div>
            <div><h1>Setu</h1><p>Indian Sign Language to Voice</p></div>
          </div>
        </div>
        <div className="system-state">
          <span className={`status-dot ${backendStatus !== "Connected" ? "is-inactive" : ""}`} />
          <span>{backendStatus === "Connected" ? "AI Tracker Active" : "Backend Offline"}</span>
        </div>
      </header>

      <main className="main">
        {/* Live Camera Feed */}
        <section className="camera-panel">
          <div className="card-header">
            <div><p className="eyebrow">Input / AI Camera</p><h2>Live AI Feed</h2></div>
            <span className="live-badge">LIVE</span>
          </div>
          <div className="camera-frame" style={{ position: "relative", minHeight: "400px" }}>
            <img 
              src="http://localhost:5000/video_feed" 
              alt="Live AI camera feed from Python" 
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
              onError={(e) => {
                e.currentTarget.src = "";
                setBackendStatus("Offline");
              }}
            />
          </div>
          <div className="camera-footer">
            <span className="connection-mark"/>
            <span>Running on Flask Localhost:5000</span>
            <button className="camera-toggle" onClick={handleMirrorToggle}>
              Toggle Mirror Mode ({mirrorMode ? "ON" : "OFF"})
            </button>
          </div>
        </section>

        {/* Translation Output */}
        <section className="translation-panel">
          <div className="card-header">
            <div><p className="eyebrow">Output / Translation</p><h2>Signal to Speech</h2></div>
            <span className="ai-badge">AI Active</span>
          </div>
          <div className="translation-flow" style={{ alignItems: "center", justifyItems: "center", padding: "40px" }}>
            <div className="translation-step natural-step" style={{ textAlign: "center" }}>
              <span className="label">DETECTED & SPOKEN SIGN</span>
              <p className="natural-text" style={{ fontSize: "3.5rem", margin: "10px 0", color: "#2c3e50" }}>
                “{prediction}”
              </p>
              {confidence > 0 && <span style={{ color: "#27ae60", fontWeight: "bold" }}>Confidence: {confidence.toFixed(1)}%</span>}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function App() {
  const [showConsole, setShowConsole] = useState(false);
  return showConsole ? (
    <DashboardView onBack={() => setShowConsole(false)} />
  ) : (
    <SetuLanding onLaunch={() => setShowConsole(true)} />
  );
}

export default App;
