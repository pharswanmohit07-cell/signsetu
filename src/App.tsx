import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import SetuDashboard from "./SetuDashboard";
import SetuLanding from "./SetuLanding (1).jsx";
import { useHandTracking } from "./ml/useHandTracking";

type ActivityEntry = {
  id: number;
  timestamp: string;
  message: string;
};

export function DashboardView({ onBack }: { onBack: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fpsFrameRef = useRef<number | null>(null);
  const fpsTimesRef = useRef<number[]>([]);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [cameraStatus, setCameraStatus] = useState<"off" | "granted" | "denied">("off");
  const [cameraError, setCameraError] = useState("");
  const [fps, setFps] = useState<number | null>(null);
  const [language, setLanguage] = useState("en-IN");
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>([]);

  const tracking = useHandTracking(videoRef, cameraEnabled && cameraStatus === "granted");

  const languageOptions = {
    "en-IN": { label: "English", speech: "Waiting for a recognized sign." },
    "hi-IN": { label: "Hindi", speech: "किसी संकेत की प्रतीक्षा है।" },
    "hi-Latn": { label: "Hinglish", speech: "Kisi sign ka intezaar hai." },
  } as const;

  const selectedLanguage = languageOptions[language as keyof typeof languageOptions];

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraEnabled(false);
    setCameraStatus("off");
    setFps(null);
  };

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("This browser does not support camera access.");
      setCameraStatus("denied");
      setCameraEnabled(false);
      return;
    }

    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraEnabled(true);
      setCameraStatus("granted");
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (error) {
      console.error("Camera error:", error);
      setCameraError("Camera permission was denied or the camera is unavailable.");
      setCameraEnabled(false);
      setCameraStatus("denied");
    }
  }, []);

  useEffect(() => {
    const initialCameraRequest = window.setTimeout(() => {
      void startCamera();
    }, 0);

    return () => {
      window.clearTimeout(initialCameraRequest);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [startCamera]);

  useEffect(() => {
    if (!cameraEnabled || cameraStatus !== "granted") {
      if (fpsFrameRef.current) cancelAnimationFrame(fpsFrameRef.current);
      fpsTimesRef.current = [];
      return;
    }

    let lastFpsUpdate = 0;
    const sampleFrame = (timestamp: number) => {
      const frameTimes = fpsTimesRef.current;
      frameTimes.push(timestamp);
      if (frameTimes.length > 30) frameTimes.shift();
      if (frameTimes.length > 1 && timestamp - lastFpsUpdate >= 500) {
        const elapsed = frameTimes[frameTimes.length - 1] - frameTimes[0];
        if (elapsed > 0) {
          setFps(Math.round(((frameTimes.length - 1) / elapsed) * 1000));
          lastFpsUpdate = timestamp;
        }
      }
      fpsFrameRef.current = requestAnimationFrame(sampleFrame);
    };

    fpsFrameRef.current = requestAnimationFrame(sampleFrame);
    return () => {
      if (fpsFrameRef.current) cancelAnimationFrame(fpsFrameRef.current);
      fpsTimesRef.current = [];
    };
  }, [cameraEnabled, cameraStatus]);

  useEffect(() => {
    if (!tracking.isReady) return;
    const timestamp = new Date().toLocaleTimeString([], { hour12: false });
    setActivityLog((entries) => {
      const message = tracking.handsDetected > 0
        ? `Hand landmarks detected (${tracking.handsDetected} hand${tracking.handsDetected === 1 ? "" : "s"})`
        : "Tracking active — no hands detected";
      if (entries[0]?.message === message) return entries;
      return [{ id: Date.now(), timestamp, message }, ...entries].slice(0, 8);
    });
  }, [tracking.handsDetected, tracking.isReady]);

  const cameraLabel = cameraStatus === "granted" ? "Camera connected" : cameraStatus === "denied" ? "Camera permission denied" : "Camera off";
  const cameraStatusText = cameraStatus === "granted" ? "Live camera is on" : cameraStatus === "denied" ? "Camera unavailable" : "Camera is off";
  const systemText = tracking.error ? "Hand tracking error" : tracking.isReady ? "AI hand tracking active" : "Loading hand tracker";

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <button className="back-button" type="button" onClick={onBack} aria-label="Back to home">
            <span aria-hidden="true">←</span><span>Back</span>
          </button>
          <div className="brand">
            <div className="logo" aria-hidden="true">S</div>
            <div><h1>Setu</h1><p>Indian Sign Language to voice</p></div>
          </div>
        </div>
        <div className="system-state">
          <span className={`status-dot ${cameraStatus !== "granted" ? "is-inactive" : ""}`} />
          <span>{systemText}</span>
        </div>
      </header>

      <main className="main">
        <section className="camera-panel">
          <div className="card-header">
            <div><p className="eyebrow">Input / camera</p><h2>Live capture</h2></div>
            <span className={`live-badge ${cameraStatus !== "granted" ? "is-inactive" : ""}`}><span className="live-dot" /> {cameraStatus === "granted" ? "LIVE" : "OFF"}</span>
          </div>

          <div className="camera-frame">
            <video className={!cameraEnabled ? "is-hidden" : ""} ref={videoRef} autoPlay muted playsInline aria-label="Live camera feed" />
            {!cameraEnabled && <div className="camera-empty-state">
              <span className="signal-orbit" aria-hidden="true" /><span>Camera unavailable</span>
              <small>{cameraError || "Turn on the camera to begin tracking"}</small>
              {cameraStatus === "denied" && <button className="retry-button" onClick={startCamera}>Try camera again</button>}
            </div>}
            <div className="camera-grid" aria-hidden="true" />
            <div className="camera-corner camera-corner-top" aria-hidden="true" />
            <div className="camera-corner camera-corner-bottom" aria-hidden="true" />
            {cameraEnabled && <span className="camera-reticle" aria-hidden="true" />}
            <span className="camera-readout">Front camera <span>•</span> {fps === null ? "--" : `${fps} fps`} <span>•</span> {cameraStatusText}</span>
          </div>

          <div className="camera-footer">
            <span className={`connection-mark ${cameraStatus !== "granted" ? "is-inactive" : ""}`} />
            <span>{cameraLabel}</span><span className="footer-divider" />
            <span className="muted">Position hands inside the frame</span>
            <button className="camera-toggle" onClick={cameraEnabled ? stopCamera : startCamera}>{cameraEnabled ? "Turn camera off" : "Turn camera on"}</button>
          </div>
        </section>

        <section className="translation-panel">
          <div className="card-header">
            <div><p className="eyebrow">Output / translation</p><h2>Signal becoming speech</h2></div>
            <span className="ai-badge">{tracking.isReady ? "AI active" : "AI loading"}</span>
          </div>

          <div className="translation-flow">
            <div className="translation-step raw-step">
              <span className="label">Detected sign</span>
              <div className="detected-sign">{tracking.handsDetected > 0 ? "Hand detected" : "Waiting"}</div>
              <span className="raw-text">{tracking.handsDetected > 0 ? `${tracking.handsDetected} hand landmark set${tracking.handsDetected === 1 ? "" : "s"} found` : "Show an ISL sign to the camera"}</span>
            </div>
            <div className="transform-arrow" aria-hidden="true"><span /><strong>track</strong><span /></div>
            <div className="translation-step natural-step">
              <span className="label">Natural speech</span>
              <p className="natural-text">“{selectedLanguage.speech}”</p>
            </div>
          </div>

          <div className="voice-status">
            <span className="speaker" aria-hidden="true">◖</span>
            <span><strong>Voice output</strong> ready in {selectedLanguage.label}</span>
            <span className="voice-wave" aria-hidden="true"><i /><i /><i /><i /></span>
          </div>
          <div className="translation-actions">
            <label htmlFor="language-select">Voice language</label>
            <select id="language-select" value={language} onChange={(event) => setLanguage(event.target.value)}>
              {Object.entries(languageOptions).map(([code, option]) => <option value={code} key={code}>{option.label}</option>)}
            </select>
          </div>
        </section>
      </main>

      <section className="activity-card" aria-label="Live activity">
        <div className="activity-heading">
          <div><p className="eyebrow">Live activity</p><h2>Recent tracking events</h2></div>
          <span className="activity-note">{tracking.isReady ? "Streaming" : "Loading"}</span>
        </div>
        <div className="activity-log" aria-live="polite">
          {activityLog.length === 0 ? <p className="activity-empty">Events will appear when hand tracking begins.</p> : activityLog.map((entry) => (
            <div className="activity-entry" key={entry.id}><time className="technical">{entry.timestamp}</time><span>{entry.message}</span></div>
          ))}
          {tracking.error && <div className="activity-entry"><span>MediaPipe: {tracking.error}</span></div>}
        </div>
      </section>

      <section className="metrics">
        <div className="metric"><span>Hand-tracker latency</span><strong className="technical">{tracking.latencyMs === null ? "--" : `${tracking.latencyMs} ms`}</strong></div>
        <div className="metric"><span>Hands detected</span><strong className="technical">{tracking.handsDetected}</strong></div>
        <div className="metric"><span>Language</span><strong>{selectedLanguage.label}</strong></div>
        <div className="metric"><span>Model</span><strong className="voice-value">MediaPipe Hands</strong></div>
      </section>
    </div>
  );
}

function App() {
  const [showConsole, setShowConsole] = useState(false);
  return showConsole ? <SetuDashboard onBack={() => setShowConsole(false)} /> : <SetuLanding onLaunch={() => setShowConsole(true)} />;
}

export default App;
