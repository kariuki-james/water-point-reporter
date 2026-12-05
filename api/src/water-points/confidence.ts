export interface ConfidenceInput {
  status: 'WORKING' | 'BROKEN';
  createdAt: Date;
}

export interface ConfidenceResult {
  score: number | null;
  tier: 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';
}

const DAY_MS = 86_400_000;
const HALF_LIFE_DAYS = 14;

export function computeConfidence(
  reports: ConfidenceInput[],
  now: Date = new Date(),
): ConfidenceResult {
  if (reports.length === 0) {
    return { score: null, tier: 'UNKNOWN' };
  }

  const nowTime = now.getTime();
  let weightedSum = 0;
  let totalWeight = 0;
  let mostRecentAgeDays = Number.POSITIVE_INFINITY;

  for (const report of reports) {
    const ageDays = (nowTime - report.createdAt.getTime()) / DAY_MS;
    const weight = Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
    const value = report.status === 'WORKING' ? 1 : 0;

    weightedSum += weight * value;
    totalWeight += weight;
    mostRecentAgeDays = Math.min(mostRecentAgeDays, ageDays);
  }

  const rawScore = totalWeight === 0 ? 0 : weightedSum / totalWeight;
  const score = Math.min(
    1,
    Math.max(0, Math.round(rawScore * 10_000) / 10_000),
  );

  let tier: ConfidenceResult['tier'];
  if (totalWeight >= 2.5 && mostRecentAgeDays <= 7) {
    tier = 'HIGH';
  } else if (totalWeight >= 1) {
    tier = 'MEDIUM';
  } else {
    tier = 'LOW';
  }

  return { score, tier };
}
