import type { HandLandmarkerResult, NormalizedLandmark } from "@mediapipe/tasks-vision";

export type FingerName = "thumb" | "index" | "middle" | "ring" | "pinky";

export type FingerState = {
  name: FingerName;
  extended: boolean;
  bendAngle: number;
  tipDistance: number;
  movement: number;
};

export type HandAnalysis = {
  label: "Left" | "Right" | "Hand";
  fingers: FingerState[];
  openness: number;
  motion: number;
};

const FINGERS: Array<{ name: FingerName; mcp: number; pip: number; dip: number; tip: number }> = [
  { name: "index", mcp: 5, pip: 6, dip: 7, tip: 8 },
  { name: "middle", mcp: 9, pip: 10, dip: 11, tip: 12 },
  { name: "ring", mcp: 13, pip: 14, dip: 15, tip: 16 },
  { name: "pinky", mcp: 17, pip: 18, dip: 19, tip: 20 },
];

function distance(a: NormalizedLandmark, b: NormalizedLandmark) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function angle(a: NormalizedLandmark, b: NormalizedLandmark, c: NormalizedLandmark) {
  const ab = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  const cb = { x: c.x - b.x, y: c.y - b.y, z: c.z - b.z };
  const denom = Math.hypot(ab.x, ab.y, ab.z) * Math.hypot(cb.x, cb.y, cb.z);
  if (!denom) return 180;
  const cosine = Math.max(-1, Math.min(1, (ab.x * cb.x + ab.y * cb.y + ab.z * cb.z) / denom));
  return Math.round((Math.acos(cosine) * 180) / Math.PI);
}

export function analyzeHands(
  result: HandLandmarkerResult,
  previous?: HandLandmarkerResult,
): HandAnalysis[] {
  return result.landmarks.slice(0, 2).map((hand, handIndex) => {
    const previousHand = previous?.landmarks[handIndex];
    const wrist = hand[0];
    const palmScale = Math.max(distance(hand[0], hand[9]), 1e-5);
    const handedness = result.handedness?.[handIndex]?.[0]?.categoryName;
    const label = handedness === "Left" || handedness === "Right" ? handedness : "Hand";

    const fingers: FingerState[] = [
      ...FINGERS.map(({ name, mcp, pip, dip, tip }) => {
        const bendAngle = Math.round((angle(hand[mcp], hand[pip], hand[dip]) + angle(hand[pip], hand[dip], hand[tip])) / 2);
        const tipDistance = distance(hand[tip], wrist) / palmScale;
        const extended = bendAngle > 145 && tipDistance > 1.55;
        const movement = previousHand
          ? distance(hand[tip], previousHand[tip]) / palmScale
          : 0;
        return { name, extended, bendAngle, tipDistance, movement };
      }),
      (() => {
        const bendAngle = Math.round(angle(hand[2], hand[3], hand[4]));
        const tipDistance = distance(hand[4], wrist) / palmScale;
        const movement = previousHand ? distance(hand[4], previousHand[4]) / palmScale : 0;
        return {
          name: "thumb" as const,
          extended: bendAngle > 145 && tipDistance > 1.15,
          bendAngle,
          tipDistance,
          movement,
        };
      })(),
    ];

    const openness = fingers.filter((finger) => finger.extended).length / fingers.length;
    const motion = fingers.reduce((sum, finger) => sum + finger.movement, 0) / fingers.length;
    return { label, fingers, openness, motion };
  });
}

export function summarizeFingerPattern(hands: HandAnalysis[]) {
  if (!hands.length) return "No hand";
  return hands
    .map((hand) => {
      const extended = hand.fingers.filter((finger) => finger.extended).map((finger) => finger.name);
      return `${hand.label}: ${extended.length ? extended.join(", ") : "closed"}`;
    })
    .join(" · ");
}
