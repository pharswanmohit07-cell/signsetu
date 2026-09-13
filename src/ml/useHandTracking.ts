import { useEffect, useRef, useState, type RefObject } from "react";
import { detectHands, loadHandLandmarker } from "./handLandmarker";

export type HandTrackingState = {
  isReady: boolean;
  handsDetected: number;
  latencyMs: number | null;
  error: string;
};

export function useHandTracking(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const [state, setState] = useState<HandTrackingState>({
    isReady: false,
    handsDetected: 0,
    latencyMs: null,
    error: "",
  });
  const processingRef = useRef(false);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      processingRef.current = false;
      setState((current) => ({ ...current, handsDetected: 0, latencyMs: null }));
      return;
    }

    let cancelled = false;

    const start = async () => {
      try {
        await loadHandLandmarker();
        if (cancelled) return;
        setState((current) => ({ ...current, isReady: true, error: "" }));

        const loop = async () => {
          if (cancelled) return;
          const video = videoRef.current;
          if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !processingRef.current) {
            processingRef.current = true;
            const started = performance.now();
            try {
              const result = await detectHands(video, performance.now());
              if (!cancelled) {
                setState((current) => ({
                  ...current,
                  handsDetected: result.landmarks.length,
                  latencyMs: Math.round(performance.now() - started),
                }));
              }
            } catch (error) {
              if (!cancelled) {
                setState((current) => ({
                  ...current,
                  error: error instanceof Error ? error.message : "Hand tracking failed.",
                }));
              }
            } finally {
              processingRef.current = false;
            }
          }
          animationRef.current = requestAnimationFrame(() => void loop());
        };
        void loop();
      } catch (error) {
        if (!cancelled) {
          setState({
            isReady: false,
            handsDetected: 0,
            latencyMs: null,
            error: error instanceof Error ? error.message : "Unable to load MediaPipe Hand Landmarker.",
          });
        }
      }
    };

    void start();
    return () => {
      cancelled = true;
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      processingRef.current = false;
    };
  }, [enabled, videoRef]);

  return state;
}
