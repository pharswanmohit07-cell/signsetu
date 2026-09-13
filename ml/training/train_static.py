"""Train the first SignSetu static-sign classifier and export it to ONNX.

Expected input: ml/dataset/static_landmarks.npz with arrays:
  X: float32 [samples, 126]
  y: int64 [samples]
  labels: optional string array containing class names

The production browser model expects 126 normalized landmark features.
"""

from pathlib import Path

import numpy as np
import torch
from torch import nn

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "ml" / "dataset" / "static_landmarks.npz"
OUT = ROOT / "public" / "models"


class SignMLP(nn.Module):
    def __init__(self, classes: int):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(126, 128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Linear(64, classes),
        )

    def forward(self, x):
        return self.net(x)


def main():
    if not DATA.exists():
        raise SystemExit(f"Missing dataset: {DATA}. Build it with the SignSetu recording/preprocessing pipeline first.")

    data = np.load(DATA, allow_pickle=True)
    X = data["X"].astype(np.float32)
    y = data["y"].astype(np.int64)
    labels = [str(x) for x in data["labels"]] if "labels" in data else [str(i) for i in range(int(y.max()) + 1)]

    if X.ndim != 2 or X.shape[1] != 126:
        raise SystemExit(f"Expected X shape [N,126], got {X.shape}")

    rng = np.random.default_rng(42)
    indices = rng.permutation(len(X))
    split = int(len(indices) * 0.85)
    train_idx, val_idx = indices[:split], indices[split:]

    x_train = torch.from_numpy(X[train_idx])
    y_train = torch.from_numpy(y[train_idx])
    x_val = torch.from_numpy(X[val_idx])
    y_val = torch.from_numpy(y[val_idx])

    model = SignMLP(len(labels))
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
    criterion = nn.CrossEntropyLoss()

    for epoch in range(60):
        model.train()
        optimizer.zero_grad()
        logits = model(x_train)
        loss = criterion(logits, y_train)
        loss.backward()
        optimizer.step()

        if (epoch + 1) % 10 == 0:
            model.eval()
            with torch.no_grad():
                val_logits = model(x_val)
                accuracy = (val_logits.argmax(1) == y_val).float().mean().item()
            print(f"epoch={epoch + 1:02d} loss={loss.item():.4f} val_accuracy={accuracy:.4f}")

    OUT.mkdir(parents=True, exist_ok=True)
    torch.onnx.export(
        model.eval(),
        torch.randn(1, 126),
        OUT / "signsetu_static.onnx",
        input_names=["features"],
        output_names=["logits"],
        opset_version=17,
    )
    (OUT / "sign_labels.json").write_text(__import__("json").dumps(labels, indent=2) + "\n", encoding="utf-8")
    print(f"Exported {OUT / 'signsetu_static.onnx'}")


if __name__ == "__main__":
    main()
