import { useEffect, useRef, useState, type RefObject } from "react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { detectHands, loadHandLandmarker } from "./handLandmarker";
import { analyzeHands, type HandAnalysis } from "./fingerAnalyzer";
import { TemporalGestureRecognizer, type GestureRecognition } from "./gestureRecognizer";

export type HandTrackingState = {
  isReady: boolean;
  handsDetected: number;
  latencyMs: number | null;
  error: string;
  result: HandLandmarkerResult | null;
  handAnalysis: HandAnalysis[];
  recognition: GestureRecognition | null;
};

export function useHandTracking(videoRef: RefObject<HTMLVideoElement | null>, enabled: boolean) {
  const [state, setState] = useState<HandTrackingState>({
    isReady: false,
    handsDetected: 0,
    latencyMs: null,
    error: "",
    result: null,
    handAnalysis: [],
    recognition: null,
  });
  const processingRef = useRef(false);
  const animationRef = useRef<number | null>(null);
  const previousResultRef = useRef<HandLandmarkerResult | null>(null);
  const recognizerRef = useRef(new TemporalGestureRecognizer());

  useEffect(() => {
    // Keep the instance used by this effect stable for the cleanup closure.
    const recognizer = recognizerRef.current;

    if (!enabled) {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      processingRef.current = false;
      previousResultRef.current = null;
      recognizer.reset();
      setState((current) => ({ ...current, handsDetected: 0, latencyMs: null, result: null, handAnalysis: [], recognition: null }));
      return;
    }

    let cancelled = false;
    recognizer.reset();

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
              const timestamp = Math.max(performance.now(), video.currentTime * 1000);
              const result = await detectHands(video, timestamp);
              const handAnalysis = analyzeHands(result, previousResultRef.current ?? undefined);
              previousResultRef.current = result;
              const recognition = recognizer.update(result, handAnalysis);
              if (!cancelled) {
                setState((current) => ({
                  ...current,
                  handsDetected: Math.min(result.landmarks.length, 2),
                  latencyMs: Math.round(performance.now() - started),
                  result,
                  handAnalysis,
                  recognition,
                }));
              }
            } catch (error) {
              if (!cancelled) setState((current) => ({ ...current, error: error instanceof Error ? error.message : "Hand tracking failed." }));
            } finally {
              processingRef.current = false;
            }
          }
          animationRef.current = requestAnimationFrame(() => void loop());
        };
        void loop();
      } catch (error) {
        if (!cancelled) {
          setState({ isReady: false, handsDetected: 0, latencyMs: null, error: error instanceof Error ? error.message : "Unable to load MediaPipe Hand Landmarker.", result: null, handAnalysis: [], recognition: null });
        }
      }
    };

    void start();
    return () => {
      cancelled = true;
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      processingRef.current = false;
      previousResultRef.current = null;
      recognizer.reset();
    };
  }, [enabled, videoRef]);

  return state;
}
