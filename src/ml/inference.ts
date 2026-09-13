import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { extractLandmarkFeatures } from "./featureExtractor";
import { loadSignClassifier, type SignPrediction } from "./classifier";

export type RecognitionResult = SignPrediction & {
  handsDetected: number;
  latencyMs: number;
};

let classifierPromise: ReturnType<typeof loadSignClassifier> | null = null;

export async function recognizeSign(result: HandLandmarkerResult): Promise<RecognitionResult | null> {
  if (!result.landmarks.length) return null;

  classifierPromise ??= loadSignClassifier();
  const classifier = await classifierPromise;
  const features = extractLandmarkFeatures(result);
  const started = performance.now();
  const prediction = await classifier.predict(features);

  return {
    ...prediction,
    handsDetected: result.landmarks.length,
    latencyMs: Math.round(performance.now() - started),
  };
}
