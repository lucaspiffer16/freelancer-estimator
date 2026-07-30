import type { Complexity, CalculationInput, CalculationResult, RiskAssessmentInput, RiskAssessmentResult, RiskLevel } from '@/types';

export function calculateEstimate(input: CalculationInput, riskLevel?: RiskLevel): CalculationResult {
  const multMap: Record<Complexity, number> = {
    low: input.complexity_low_mult,
    medium: input.complexity_medium_mult,
    high: input.complexity_high_mult,
  };

  const total_hours = input.features.reduce(
    (acc, f) => acc + f.hours * multMap[f.complexity],
    0
  );

  const buffer_hours = total_hours * (input.buffer_percent / 100);
  const total_hours_with_buffer = total_hours + buffer_hours;
  const base_value = total_hours_with_buffer * input.hourly_rate;
  const contingency_value = base_value * (input.contingency_percent / 100);
  const recommended_value = base_value + contingency_value;
  const effective_hourly_rate = total_hours > 0 ? recommended_value / total_hours : 0;

  return {
    total_hours,
    buffer_hours,
    buffer_percent: input.buffer_percent,
    total_hours_with_buffer,
    hourly_rate: input.hourly_rate,
    base_value,
    contingency_value,
    recommended_value,
    effective_hourly_rate,
    risk_level: riskLevel ?? 'medium',
  };
}

export const RISK_BUFFER_DEFAULTS: Record<RiskLevel, number> = {
  low: 5,
  medium: 15,
  high: 25,
  critical: 40,
};

export function resolveBufferForRiskLevel(
  riskLevel: RiskLevel,
  buffers: Partial<Record<RiskLevel, number>>
): number {
  return buffers[riskLevel] ?? RISK_BUFFER_DEFAULTS[riskLevel] ?? RISK_BUFFER_DEFAULTS.medium;
}

export function assessRisk(input: RiskAssessmentInput): RiskAssessmentResult {
  const overall_risk_score = input.scope_clarity + input.tech_familiarity + input.deadline_pressure + input.client_relationship;

  let risk_level: RiskLevel;
  if (overall_risk_score <= 7) risk_level = 'low';
  else if (overall_risk_score <= 12) risk_level = 'medium';
  else if (overall_risk_score <= 16) risk_level = 'high';
  else risk_level = 'critical';

  return { overall_risk_score, risk_level };
}
