export type SmoothedPrediction = {
  label: string;
  confidence: number;
  committed: boolean;
};

export class TemporalSmoother {
  private readonly windowSize: number;
  private readonly minConfidence: number;
  private readonly history: Array<{ label: string; confidence: number }> = [];
  private lastCommitted = "";

  constructor(windowSize = 8, minConfidence = 0.75) {
    this.windowSize = windowSize;
    this.minConfidence = minConfidence;
  }

  update(label: string, confidence: number): SmoothedPrediction {
    this.history.push({ label, confidence });
    if (this.history.length > this.windowSize) this.history.shift();

    const candidates = this.history.filter((item) => item.confidence >= this.minConfidence);
    if (!candidates.length) return { label: "UNKNOWN", confidence, committed: false };

    const counts = new Map<string, number>();
    for (const item of candidates) counts.set(item.label, (counts.get(item.label) ?? 0) + 1);

    let bestLabel = "UNKNOWN";
    let bestCount = 0;
    for (const [candidate, count] of counts) {
      if (count > bestCount) {
        bestLabel = candidate;
        bestCount = count;
      }
    }

    const averageConfidence = candidates
      .filter((item) => item.label === bestLabel)
      .reduce((sum, item) => sum + item.confidence, 0) / Math.max(bestCount, 1);

    const stable = bestCount >= Math.ceil(this.windowSize * 0.7);
    const committed = stable && bestLabel !== "UNKNOWN" && bestLabel !== this.lastCommitted;
    if (committed) this.lastCommitted = bestLabel;

    return { label: bestLabel, confidence: averageConfidence, committed };
  }

  reset() {
    this.history.length = 0;
    this.lastCommitted = "";
  }
}
