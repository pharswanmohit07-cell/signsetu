import * as ort from "onnxruntime-web";

export type SignPrediction = {
  label: string;
  confidence: number;
};

export type SignClassifier = {
  predict(features: Float32Array): Promise<SignPrediction>;
  dispose(): void;
};

const MODEL_PATH = "/models/signsetu_static.onnx";
const LABEL_PATH = "/models/sign_labels.json";

let sessionPromise: Promise<ort.InferenceSession> | null = null;
let labelsPromise: Promise<string[]> | null = null;

async function loadSession() {
  if (!sessionPromise) {
    sessionPromise = ort.InferenceSession.create(MODEL_PATH, {
      executionProviders: ["wasm"],
    }).catch((error) => {
      sessionPromise = null;
      throw error;
    });
  }
  return sessionPromise;
}

async function loadLabels() {
  if (!labelsPromise) {
    labelsPromise = fetch(LABEL_PATH)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Unable to load sign labels (${response.status}).`);
        return response.json() as Promise<string[]>;
      })
      .catch((error) => {
        labelsPromise = null;
        throw error;
      });
  }
  return labelsPromise;
}

export async function loadSignClassifier(): Promise<SignClassifier> {
  const [session, labels] = await Promise.all([loadSession(), loadLabels()]);
  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];

  if (!inputName || !outputName) throw new Error("Invalid SignSetu ONNX model: missing input/output.");

  return {
    async predict(features) {
      const tensor = new ort.Tensor("float32", features, [1, features.length]);
      const output = await session.run({ [inputName]: tensor });
      const value = output[outputName];
      if (!(value instanceof ort.Tensor)) throw new Error("Invalid SignSetu model output.");

      const scores = Array.from(value.data as Float32Array);
      if (!scores.length) return { label: "UNKNOWN", confidence: 0 };

      const maxLogit = Math.max(...scores);
      const probabilities = scores.map((score) => Math.exp(score - maxLogit));
      const total = probabilities.reduce((sum, score) => sum + score, 0);
      const bestIndex = probabilities.indexOf(Math.max(...probabilities));
      const confidence = total > 0 ? probabilities[bestIndex] / total : 0;

      return {
        label: labels[bestIndex] ?? "UNKNOWN",
        confidence,
      };
    },
    dispose() {
      // The shared ONNX session is intentionally kept alive for subsequent predictions.
    },
  };
}
