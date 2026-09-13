import { useEffect, useRef, useState } from "react";
import { useHandTracking } from "./ml/useHandTracking";
import type { HandAnalysis } from "./ml/fingerAnalyzer";

type Props = { onBack: () => void };
const fingers = ["thumb", "index", "middle", "ring", "pinky"] as const;
const labels: Record<(typeof fingers)[number], string> = {
  thumb: "Thumb",
  index: "Index",
  middle: "Middle",
  ring: "Ring",
  pinky: "Pinky",
};

const links: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15],
  [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

function pattern(hand: HandAnalysis) {
  const open = hand.fingers.filter((finger) => finger.extended).length;
  if (open === 5) return "Open palm";
  if (open === 0) return "Closed hand";
  return `${open} fingers extended`;
}

function Overlay({ result }: { result: ReturnType<typeof useHandTracking>["result"] }) {
  if (!result?.landmarks?.length) return null;

  return (
    <svg
      className="video-landmark-overlay"
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      aria-label="Detected hand landmarks"
    >
      {result.landmarks.slice(0, 2).map((hand, handIndex) => (
        <g key={handIndex}>
          {links.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={1 - hand[a].x}
              y1={hand[a].y}
              x2={1 - hand[b].x}
              y2={hand[b].y}
            />
          ))}
          {hand.map((point, pointIndex) => (
            <circle
              key={pointIndex}
              cx={1 - point.x}
              cy={point.y}
              r=".009"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

function FingerReadout({ hands }: { hands: HandAnalysis[] }) {
  if (hands.length === 0) {
    return (
      <div className="video-finger-readout">
        <p>No hands detected in the current video frame.</p>
      </div>
    );
  }

  return (
    <div className="video-finger-readout">
      {hands.map((hand, handIndex) => (
        <div className="video-hand-readout" key={`${hand.label}-${handIndex}`}>
          <div className="video-hand-title">
            <strong>{hand.label} hand</strong>
            <span>{pattern(hand)}</span>
          </div>
          <div className="video-finger-grid">
            {fingers.map((name) => {
              const finger = hand.fingers.find((item) => item.name === name);
              if (!finger) return null;

              return (
                <div className={finger.extended ? "open" : "bent"} key={name}>
                  <b>{labels[name]}</b>
                  <span>{finger.extended ? "OPEN" : "BENT"}</span>
                  <small>
                    {Math.round(finger.bendAngle)}° · {Math.round(finger.movement * 100)}% move
                  </small>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function VideoTranslator({ onBack }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState("");
  const [fileName, setFileName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [language, setLanguage] = useState("English");
  const tracking = useHandTracking(videoRef, Boolean(source) && playing);

  useEffect(() => {
    return () => {
      if (source) URL.revokeObjectURL(source);
    };
  }, [source]);

  const chooseVideo = (file: File | undefined) => {
    if (!file || !file.type.startsWith("video/")) return;
    if (source) URL.revokeObjectURL(source);
    setSource(URL.createObjectURL(file));
    setFileName(file.name);
    setPlaying(false);
  };

  const start = async () => {
    if (!videoRef.current) return;
    try {
      await videoRef.current.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const pause = () => {
    videoRef.current?.pause();
    setPlaying(false);
  };

  const output = tracking.handsDetected
    ? tracking.handAnalysis.map(pattern).join(" + ")
    : "Waiting for a sign";
  const speech = tracking.handsDetected
    ? `Detected: ${output}`
    : "Play the video to analyze the ISL signs.";

  return (
    <div className="app video-lab">
      <header className="header">
        <div className="header-left">
          <button className="back-button" onClick={onBack}>← <span>Back</span></button>
          <div className="brand">
            <div className="logo">S</div>
            <div>
              <h1>Setu Video Lab</h1>
              <p>Upload an ISL video and inspect the result frame by frame</p>
            </div>
          </div>
        </div>
        <div className="system-state">
          <span className="status-dot" />
          {tracking.isReady ? "AI video tracking active" : "Ready"}
        </div>
      </header>

      <div className="video-toolbar">
        <label className="video-upload">
          <input
            type="file"
            accept="video/*"
            onChange={(event) => chooseVideo(event.target.files?.[0])}
          />
          <span>Choose ISL video</span>
        </label>
        <span className="video-file-name">{fileName || "No video selected"}</span>
        <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Output language">
          <option>English</option>
          <option>Hindi</option>
          <option>Hinglish</option>
        </select>
      </div>

      <main className="video-lab-grid">
        <section className="camera-panel">
          <div className="card-header">
            <div>
              <p className="eyebrow">Input / uploaded video</p>
              <h2>Video playback + landmarks</h2>
            </div>
            <span className="ai-badge">{tracking.handsDetected} hands</span>
          </div>

          <div className="camera-frame video-frame">
            {source ? (
              <>
                <video
                  ref={videoRef}
                  src={source}
                  playsInline
                  muted
                  controls
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={() => setPlaying(false)}
                  aria-label="Uploaded ISL video"
                />
                <Overlay result={tracking.result} />
              </>
            ) : (
              <div className="camera-empty-state">
                <span className="signal-orbit" />
                <span>Upload an ISL video</span>
                <small>MP4, WebM or another browser-supported video</small>
              </div>
            )}
          </div>

          <div className="camera-footer">
            <span className="connection-mark" />
            {source ? fileName : "Waiting for video"}
            <span className="footer-divider" />
            <span className="muted">
              {tracking.latencyMs === null ? "--" : `${tracking.latencyMs} ms/frame`}
            </span>
            {source && (
              <button className="camera-toggle" onClick={playing ? pause : start}>
                {playing ? "Pause analysis" : "Play + analyze"}
              </button>
            )}
          </div>
        </section>

        <section className="translation-panel">
          <div className="card-header">
            <div>
              <p className="eyebrow">Output / translation record</p>
              <h2>What Setu detects</h2>
            </div>
            <span className="ai-badge">Live result</span>
          </div>

          <div className="video-output">
            <span className="label">Detected sign</span>
            <strong>{output}</strong>
            <p>
              Hand landmarks and finger movement are analyzed from the uploaded video. The final
              word/sentence comes from the trained ISL classifier when its model is installed.
            </p>
            <div className="video-language-output">
              <span>Target language</span>
              <b>{language}</b>
              <div className="natural-text">“{speech}”</div>
            </div>
          </div>

          <FingerReadout hands={tracking.handAnalysis} />

          <div className="voice-status">
            <span className="speaker">◖</span>
            <span>
              <strong>Video translation</strong> {tracking.isReady ? "analyzing" : "idle"}
            </span>
          </div>
        </section>
      </main>

      <section className="activity-card">
        <div className="activity-heading">
          <div>
            <p className="eyebrow">Video analysis</p>
            <h2>Frame diagnostics</h2>
          </div>
          <span className="activity-note">{playing ? "Streaming" : "Paused"}</span>
        </div>
        <div className="video-diagnostics">
          <span>Hands <b>{tracking.handsDetected}/2</b></span>
          <span>Landmarker <b>{tracking.latencyMs === null ? "--" : `${tracking.latencyMs} ms`}</b></span>
          <span>Finger states <b>{tracking.handAnalysis.reduce((count, hand) => count + hand.fingers.length, 0)}/10</b></span>
          <span>Source <b>{fileName ? "Local video" : "None"}</b></span>
        </div>
      </section>
    </div>
  );
}
