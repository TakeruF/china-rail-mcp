import { TRAIN_TYPE_CODES, type TrainType } from '../domain/train.js';

// Old T/K services were withdrawn in batch one; their new EMU uses start in batch two.
// This is not an assumed date for batch two. Use the train's originating date,
// rather than the query date, for services still running across the changeover.
const CONVENTIONAL_REFORM_DATE = '2026-11-25';

const labels: Record<TrainType, string> = {
  X: '高速旅客列车（X字头）',
  G: '高速动车组列车',
  D: '动车组列车',
  C: '城际动车组列车',
  S: '市郊列车',
  Z: '快速旅客列车（Z字头）',
  N: '快速旅客列车（N字头）',
  V: '普速旅客列车',
  T: '高速旅客列车（T字头）',
  K: '高速旅客列车（K字头）',
  L: '临时旅客列车',
  Y: '普速旅游列车',
  OTHER: '其他列车',
};

const knownPrefixes = new Set<string>(TRAIN_TYPE_CODES.filter((code) => code !== 'OTHER'));
const legacyLabels: Partial<Record<TrainType, string>> = {
  Z: '直达特快列车',
  T: '特快列车',
  K: '快速列车',
  Y: '旅游列车',
};

export function classifyTrainNumber(
  trainNumber: string,
  originatingDate?: string,
): {
  trainType: TrainType;
  trainTypeLabel: string;
  upstreamTrainType?: string;
} {
  const normalized = trainNumber.trim().toUpperCase();
  // Match the whole alphabetic prefix: DH/DJ are not D passenger services.
  const prefix = /^[A-Z]+/.exec(normalized)?.[0] ?? normalized.charAt(0);
  const trainType: TrainType = knownPrefixes.has(prefix) ? (prefix as TrainType) : 'OTHER';
  return {
    trainType,
    trainTypeLabel:
      originatingDate && originatingDate < CONVENTIONAL_REFORM_DATE
        ? (legacyLabels[trainType] ?? labels[trainType])
        : labels[trainType],
    ...(trainType === 'OTHER' && prefix ? { upstreamTrainType: prefix } : {}),
  };
}
