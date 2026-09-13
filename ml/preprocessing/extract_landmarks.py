"""Extract normalized two-hand MediaPipe landmarks from labeled sign videos.

Input CSV columns:
  video_path,label,signer_id

Output:
  ml/dataset/static_landmarks.npz

This intentionally keeps signer_id available for a later signer-held-out split.
"""

from pathlib import Path
import csv

import cv2
import mediapipe as mp
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = ROOT / "ml" / "dataset" / "annotations.csv"
OUT_PATH = ROOT / "ml" / "dataset" / "static_landmarks.npz"

mp_hands = mp.solutions.hands


def normalize_hand(hand):
    wrist = hand[0]
    scale = max(
        ((hand[0].x - hand[9].x) ** 2 + (hand[0].y - hand[9].y) ** 2 + (hand[0].z - hand[9].z) ** 2) ** 0.5,
        1e-6,
    )
    values = []
    for point in hand:
        values.extend([(point.x - wrist.x) / scale, (point.y - wrist.y) / scale, (point.z - wrist.z) / scale])
    return values


def extract_video(video_path, hands):
    capture = cv2.VideoCapture(str(video_path))
    samples = []
    while True:
        ok, frame = capture.read()
        if not ok:
            break
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = hands.process(rgb)
        if not result.multi_hand_landmarks:
            continue

        features = np.zeros(126, dtype=np.float32)
        for index, detected in enumerate(result.multi_hand_landmarks[:2]):
            normalized = normalize_hand(detected.landmark)
            features[index * 63 : index * 63 + 63] = normalized
        samples.append(features)
    capture.release()
    return samples


def main():
    if not CSV_PATH.exists():
        raise SystemExit(f"Missing {CSV_PATH}. Create annotations.csv with video_path,label,signer_id columns.")

    labels = []
    samples = []
    targets = []

    with CSV_PATH.open(newline="", encoding="utf-8") as handle, mp_hands.Hands(
        static_image_mode=False,
        max_num_hands=2,
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5,
    ) as hands:
        for row in csv.DictReader(handle):
            label = row["label"]
            if label not in labels:
                labels.append(label)
            label_index = labels.index(label)
            video_path = Path(row["video_path"])
            if not video_path.is_absolute():
                video_path = ROOT / video_path

            for feature_vector in extract_video(video_path, hands):
                samples.append(feature_vector)
                targets.append(label_index)

    if not samples:
        raise SystemExit("No hand landmarks were extracted. Check the videos and annotations.")

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(
        OUT_PATH,
        X=np.asarray(samples, dtype=np.float32),
        y=np.asarray(targets, dtype=np.int64),
        labels=np.asarray(labels),
    )
    print(f"Saved {len(samples)} samples across {len(labels)} labels to {OUT_PATH}")


if __name__ == "__main__":
    main()
