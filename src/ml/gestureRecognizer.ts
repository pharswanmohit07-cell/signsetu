import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import type { HandAnalysis } from "./fingerAnalyzer";

type FrameSample = { x: number; y: number; openCount: number };
export type GestureRecognition = { label: string; confidence: number; reason: string };

const HISTORY_LIMIT = 30;
const MIN_SAMPLES = 8;
function clamp(value: number) { return Math.max(0, Math.min(1, value)); }
function distance(a: FrameSample, b: FrameSample) { return Math.hypot(a.x - b.x, a.y - b.y); }

function getDominantHand(result: HandLandmarkerResult, analyses: HandAnalysis[]): FrameSample | null {
  if (!result.landmarks.length) return null;
  let bestIndex = 0; let bestScore = -1;
  result.landmarks.slice(0, 2).forEach((hand, index) => {
    const analysis = analyses[index];
    const openCount = analysis?.fingers.filter((finger) => finger.extended).length ?? 0;
    const wrist = hand[0]; const palm = hand[9] ?? wrist;
    const score = openCount * 2 + Math.abs(palm.x - wrist.x) + Math.abs(palm.y - wrist.y);
    if (score > bestScore) { bestScore = score; bestIndex = index; }
  });
  const hand = result.landmarks[bestIndex]; const analysis = analyses[bestIndex];
  if (!hand || !analysis) return null;
  const palm = hand[9] ?? hand[0];
  return { x: palm.x, y: palm.y, openCount: analysis.fingers.filter((finger) => finger.extended).length };
}

/** Temporal fallback for the greeting pattern until a trained ISL model is supplied. */
export class TemporalGestureRecognizer {
  private history: FrameSample[] = [];
  reset() { this.history = []; }

  update(result: HandLandmarkerResult, analyses: HandAnalysis[]): GestureRecognition | null {
    const sample = getDominantHand(result, analyses);
    if (!sample) { this.history = []; return null; }
    this.history.push(sample);
    if (this.history.length > HISTORY_LIMIT) this.history.shift();
    if (this.history.length < MIN_SAMPLES) return null;

    const samples = this.history;
    const first = samples[0]; const last = samples[samples.length - 1];
    const openRatio = samples.filter((item) => item.openCount >= 4).length / samples.length;
    const extendedRatio = samples.filter((item) => item.openCount >= 3).length / samples.length;
    const pathLength = samples.slice(1).reduce((sum, item, index) => sum + distance(item, samples[index]), 0);
    const displacement = Math.hypot(last.x - first.x, last.y - first.y);
    const horizontalRange = Math.max(...samples.map((item) => item.x)) - Math.min(...samples.map((item) => item.x));
    const verticalRange = Math.max(...samples.map((item) => item.y)) - Math.min(...samples.map((item) => item.y));
    const avgY = samples.reduce((sum, item) => sum + item.y, 0) / samples.length;
    const horizontalReversals = samples.slice(2).reduce((count, item, index) => {
      const a = samples[index]; const b = samples[index + 1];
      const prev = b.x - a.x; const next = item.x - b.x;
      return count + (Math.abs(prev) > 0.008 && Math.abs(next) > 0.008 && Math.sign(prev) !== Math.sign(next) ? 1 : 0);
    }, 0);

    // The supplied 5-second clip contains a raised open palm rather than a large wave.
    // Combine shape, raised position and temporal stability instead of requiring a wave.
    const openScore = clamp((openRatio - 0.30) / 0.55);
    const extendedScore = clamp((extendedRatio - 0.50) / 0.45);
    const raisedScore = clamp((0.78 - avgY) / 0.30);
    const waveScore = clamp((horizontalRange - 0.025) / 0.14);
    const pathScore = clamp((pathLength - 0.05) / 0.32);
    const reversalScore = clamp(horizontalReversals / 2);
    const stabilityScore = clamp(1 - Math.max(0, displacement - 0.32) / 0.22);
    const verticalMotionScore = clamp((verticalRange - 0.025) / 0.14);
    const confidence = clamp(
      openScore * 0.34 + extendedScore * 0.23 + raisedScore * 0.16 +
      waveScore * 0.08 + pathScore * 0.07 + reversalScore * 0.04 +
      stabilityScore * 0.04 + verticalMotionScore * 0.04,
    );

    if (confidence >= 0.50 && openRatio >= 0.30 && extendedRatio >= 0.50) {
      return { label: "Hello", confidence, reason: "Raised open palm + temporal greeting pattern" };
    }
    return { label: "UNKNOWN", confidence: Math.min(confidence, 0.55), reason: "Tracking hand shape and movement sequence" };
  }
}
