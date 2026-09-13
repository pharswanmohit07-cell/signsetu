import { FaceLandmarker, FilesetResolver, type FaceLandmarkerResult } from "@mediapipe/tasks-vision";

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

let faceLandmarker: FaceLandmarker | null = null;
let loading: Promise<FaceLandmarker> | null = null;

export async function loadFaceLandmarker() {
  if (faceLandmarker) return faceLandmarker;
  if (loading) return loading;
  loading = (async () => {
    const vision = await FilesetResolver.forVisionTasks(WASM_URL);
    try {
      faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
        outputFaceBlendshapes: true,
      });
    } catch {
      faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
        runningMode: "VIDEO",
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
        outputFaceBlendshapes: true,
      });
    }
    return faceLandmarker;
  })();
  try {
    return await loading;
  } finally {
    loading = null;
  }
}

export function detectFace(video: HTMLVideoElement, timestampMs: number): FaceLandmarkerResult {
  if (!faceLandmarker) throw new Error("Face Landmarker is not loaded.");
  return faceLandmarker.detectForVideo(video, timestampMs);
}

export function closeFaceLandmarker() {
  faceLandmarker?.close();
  faceLandmarker = null;
  loading = null;
}
