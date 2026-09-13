import {
  FilesetResolver,
  HandLandmarker,
  type HandLandmarkerResult,
} from "@mediapipe/tasks-vision";

const WASM_PATH = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm";
const MODEL_PATH =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export type HandTrackingResult = HandLandmarkerResult;

let landmarkerPromise: Promise<HandLandmarker> | null = null;

async function createHandLandmarker(): Promise<HandLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
  const options = {
    runningMode: "VIDEO" as const,
    numHands: 2,
    // Slightly lower thresholds improve recall for smaller/darker hands in uploaded clips.
    // Temporal recognition below prevents a single weak detection from becoming a sign.
    minHandDetectionConfidence: 0.35,
    minHandPresenceConfidence: 0.35,
    minTrackingConfidence: 0.4,
  };

  try {
    return await HandLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { modelAssetPath: MODEL_PATH, delegate: "GPU" },
    });
  } catch (gpuError) {
    console.warn("MediaPipe GPU delegate unavailable; falling back to CPU.", gpuError);
    return HandLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { modelAssetPath: MODEL_PATH, delegate: "CPU" },
    });
  }
}

export function loadHandLandmarker(): Promise<HandLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = createHandLandmarker().catch((error) => {
      landmarkerPromise = null;
      throw error;
    });
  }
  return landmarkerPromise;
}

export async function detectHands(video: HTMLVideoElement, timestampMs: number): Promise<HandTrackingResult> {
  const landmarker = await loadHandLandmarker();
  return landmarker.detectForVideo(video, timestampMs);
}

export async function closeHandLandmarker(): Promise<void> {
  if (!landmarkerPromise) return;
  const landmarker = await landmarkerPromise;
  landmarker.close();
  landmarkerPromise = null;
}
