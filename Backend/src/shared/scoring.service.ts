export interface ScoringRuleKey {
  correctAnswers: string[];
  caseSensitive?: boolean;
  partialCredit?: boolean;
}

export interface CustomScoringBandEntry {
  minRaw: number;
  band: number;
}

export const DEFAULT_40_BAND_TABLE: CustomScoringBandEntry[] = [
  { minRaw: 39, band: 9.0 },
  { minRaw: 37, band: 8.5 },
  { minRaw: 35, band: 8.0 },
  { minRaw: 33, band: 7.5 },
  { minRaw: 30, band: 7.0 },
  { minRaw: 27, band: 6.5 },
  { minRaw: 23, band: 6.0 },
  { minRaw: 19, band: 5.5 },
  { minRaw: 15, band: 5.0 },
  { minRaw: 12, band: 4.5 },
  { minRaw: 8, band: 4.0 },
  { minRaw: 5, band: 3.5 },
  { minRaw: 2, band: 3.0 },
  { minRaw: 1, band: 2.5 },
];

export const normalizeToken = (val: string, caseSensitive = false): string => {
  const collapsed = val.trim().replace(/\s+/g, ' ');
  return caseSensitive ? collapsed : collapsed.toLowerCase();
};

export const scoreObjectiveAnswer = (
  submitted: string | string[] | null | undefined,
  maxMarks: number,
  key: ScoringRuleKey
): { isCorrect: boolean; awardedPoints: number } => {
  if (!submitted || key.correctAnswers.length === 0) {
    return { isCorrect: false, awardedPoints: 0 };
  }

  const caseSensitive = Boolean(key.caseSensitive);

  if (Array.isArray(submitted)) {
    const userTokens = Array.from(
      new Set(submitted.map((v) => normalizeToken(v, caseSensitive)).filter(Boolean))
    );
    const expectedTokens = Array.from(
      new Set(key.correctAnswers.map((v) => normalizeToken(v, caseSensitive)).filter(Boolean))
    );
    if (expectedTokens.length === 0) return { isCorrect: false, awardedPoints: 0 };

    const matches = userTokens.filter((token) => expectedTokens.includes(token)).length;
    const exactMatch =
      matches === expectedTokens.length && userTokens.length === expectedTokens.length;

    if (exactMatch) {
      return { isCorrect: true, awardedPoints: maxMarks };
    }
    if (key.partialCredit && matches > 0 && userTokens.length <= expectedTokens.length) {
      const ratio = matches / expectedTokens.length;
      return {
        isCorrect: false,
        awardedPoints: Number((maxMarks * ratio).toFixed(2)),
      };
    }
    return { isCorrect: false, awardedPoints: 0 };
  }

  const normalizedUser = normalizeToken(submitted, caseSensitive);
  if (!normalizedUser) return { isCorrect: false, awardedPoints: 0 };

  const isCorrect = key.correctAnswers.some(
    (candidate) => normalizeToken(candidate, caseSensitive) === normalizedUser
  );
  return { isCorrect, awardedPoints: isCorrect ? maxMarks : 0 };
};

export const convertRawScoreToBand = (
  rawCorrect: number,
  totalQuestions: number,
  customTable?: CustomScoringBandEntry[] | null
): number => {
  if (totalQuestions <= 0) return 0;
  const table =
    Array.isArray(customTable) && customTable.length > 0 ? customTable : DEFAULT_40_BAND_TABLE;

  const normalized40 = customTable ? rawCorrect : (rawCorrect / totalQuestions) * 40;
  const sorted = [...table].sort((a, b) => b.minRaw - a.minRaw);
  for (const row of sorted) {
    if (normalized40 >= row.minRaw) return row.band;
  }
  return 0;
};

export const roundIeltsBand = (score: number): number => {
  const clamped = Math.max(0, Math.min(9, score));
  return Math.round(clamped * 2) / 2;
};
