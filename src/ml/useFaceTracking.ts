import { useEffect, useRef, useState, type RefObject } from "react";
import type { FaceLandmarkerResult } from "@mediapipe/tasks-vision";
import { detectFace, loadFaceLandmarker } from "./faceTracker";

export type FaceMotion = {
  faceDetected: boolean;
  movement: number;
  horizontal: "left" | "right" | "center";
  vertical: "up" | "down" | "center";
  mouthOpen: boolean;
  smiling: boolean;
  result: FaceLandmarkerResult | null;
  latencyMs: number | null;
  error: string;
};

const initial: FaceMotion = {
  faceDetected: false, movement: 0, horizontal: "center", vertical: "center", mouthOpen: false,
  smiling: false, result: null, latencyMs: null, error: "",
};

function blendshape(result: FaceLandmarkerResult, names: string[]) {
  const categories = result.faceBlendshapes?.[0]?.categories ?? [];
  return Math.max(0, ...categories.filter((item) => names.includes(item.categoryName)).map((item) => item.score));
}

export function useFaceTracking(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const [state, setState] = useState<FaceMotion>(initial);
  const animationRef = useRef<number | null>(null);
  const processingRef = useRef(false);
  const previousCenter = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      processingRef.current = false;
      previousCenter.current = null;
      setState(initial);
      return;
    }
    let cancelled = false;
    const start = async () => {
      try {
        await loadFaceLandmarker();
        if (cancelled) return;
        const loop = async () => {
          if (cancelled) return;
          const video = videoRef.current;
          if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !processingRef.current) {
            processingRef.current = true;
            const started = performance.now();
            try {
              const result = detectFace(video, performance.now());
              const face = result.faceLandmarks?.[0];
              if (face?.length) {
                const center = face[1] ?? face[0];
                const previous = previousCenter.current;
                const delta = previous ? Math.hypot(center.x - previous.x, center.y - previous.y) : 0;
                previousCenter.current = { x: center.x, y: center.y };
                const horizontal = center.x < 0.42 ? "left" : center.x > 0.58 ? "right" : "center";
                const vertical = center.y < 0.42 ? "up" : center.y > 0.58 ? "down" : "center";
                const mouthOpen = blendshape(result, ["jawOpen", "mouthOpen"]) > 0.35;
                const smiling = Math.max(blendshape(result, ["mouthSmileLeft"]), blendshape(result, ["mouthSmileRight"])) > 0.4;
                if (!cancelled) setState({ faceDetected: true, movement: Math.min(delta * 1000, 100), horizontal, vertical, mouthOpen, smiling, result, latencyMs: Math.round(performance.now() - started), error: "" });
              } else if (!cancelled) {
                setState((current) => ({ ...current, faceDetected: false, movement: 0, result, latencyMs: Math.round(performance.now() - started) }));
              }
            } catch (error) {
              if (!cancelled) setState((current) => ({ ...current, error: error instanceof Error ? error.message : "Face tracking failed." }));
            } finally { processingRef.current = false; }
          }
          animationRef.current = requestAnimationFrame(() => void loop());
        };
        void loop();
      } catch (error) {
        if (!cancelled) setState((current) => ({ ...current, error: error instanceof Error ? error.message : "Unable to load Face Landmarker." }));
      }
    };
    void start();
    return () => { cancelled = true; if (animationRef.current !== null) cancelAnimationFrame(animationRef.current); animationRef.current = null; processingRef.current = false; previousCenter.current = null; };
  }, [enabled, videoRef]);
  return state;
}
