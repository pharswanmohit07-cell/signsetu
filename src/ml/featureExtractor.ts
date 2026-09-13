import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

export const LANDMARK_FEATURES = 126;

function distance3D(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function normalizeHand(hand: HandLandmarkerResult["landmarks"][number]): number[] {
  const wrist = hand[0];
  const scale = Math.max(distance3D(hand[0], hand[9]), 1e-6);

  return hand.flatMap((landmark) => [
    (landmark.x - wrist.x) / scale,
    (landmark.y - wrist.y) / scale,
    (landmark.z - wrist.z) / scale,
  ]);
}

export function extractLandmarkFeatures(result: HandLandmarkerResult): Float32Array {
  const hands = result.landmarks.slice(0, 2);
  const features = new Float32Array(LANDMARK_FEATURES);

  for (let handIndex = 0; handIndex < 2; handIndex += 1) {
    const hand = hands[handIndex];
    if (!hand) continue;

    const normalized = normalizeHand(hand);
    features.set(normalized, handIndex * 63);
  }

  return features;
}

export function countDetectedHands(result: HandLandmarkerResult): number {
  return Math.min(result.landmarks.length, 2);
}
