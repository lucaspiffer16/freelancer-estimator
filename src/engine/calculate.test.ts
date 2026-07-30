import { calculateEstimate, assessRisk, resolveBufferForRiskLevel } from './calculate';

describe('calculateEstimate', () => {
  const baseInput = {
    features: [
      { hours: 10, complexity: 'low' as const },
      { hours: 20, complexity: 'medium' as const },
      { hours: 5, complexity: 'high' as const },
    ],
    hourly_rate: 100,
    complexity_low_mult: 0.8,
    complexity_medium_mult: 1.0,
    complexity_high_mult: 1.3,
    buffer_percent: 20,
    contingency_percent: 10,
  };

  it('calculates total_hours with complexity multipliers', () => {
    const result = calculateEstimate(baseInput);
    expect(result.total_hours).toBe(10 * 0.8 + 20 * 1.0 + 5 * 1.3);
  });

  it('calculates buffer_hours as percentage of total_hours', () => {
    const result = calculateEstimate(baseInput);
    const expectedTotal = 10 * 0.8 + 20 * 1.0 + 5 * 1.3;
    expect(result.buffer_hours).toBeCloseTo(expectedTotal * 0.2);
  });

  it('calculates total_hours_with_buffer', () => {
    const result = calculateEstimate(baseInput);
    expect(result.total_hours_with_buffer).toBeCloseTo(result.total_hours + result.buffer_hours);
  });

  it('calculates base_value from total_with_buffer * hourly_rate', () => {
    const result = calculateEstimate(baseInput);
    expect(result.base_value).toBeCloseTo(result.total_hours_with_buffer * 100);
  });

  it('calculates contingency_value as percentage of base_value', () => {
    const result = calculateEstimate(baseInput);
    expect(result.contingency_value).toBeCloseTo(result.base_value * 0.1);
  });

  it('calculates recommended_value as base + contingency', () => {
    const result = calculateEstimate(baseInput);
    expect(result.recommended_value).toBeCloseTo(result.base_value + result.contingency_value);
  });

  it('calculates effective_hourly_rate as recommended / total_hours', () => {
    const result = calculateEstimate(baseInput);
    expect(result.effective_hourly_rate).toBeCloseTo(result.recommended_value / result.total_hours);
  });

  it('handles empty features', () => {
    const result = calculateEstimate({ ...baseInput, features: [] });
    expect(result.total_hours).toBe(0);
    expect(result.recommended_value).toBe(0);
    expect(result.effective_hourly_rate).toBe(0);
  });

  it('handles zero hours features', () => {
    const result = calculateEstimate({ ...baseInput, features: [{ hours: 0, complexity: 'medium' }] });
    expect(result.total_hours).toBe(0);
    expect(result.buffer_hours).toBe(0);
    expect(result.recommended_value).toBe(0);
  });

  it('stores buffer_percent and hourly_rate in result', () => {
    const result = calculateEstimate(baseInput);
    expect(result.buffer_percent).toBe(20);
    expect(result.hourly_rate).toBe(100);
  });
});

describe('assessRisk', () => {
  it('returns low risk for score <= 7', () => {
    const result = assessRisk({ scope_clarity: 1, tech_familiarity: 1, deadline_pressure: 1, client_relationship: 1 });
    expect(result.risk_level).toBe('low');
    expect(result.overall_risk_score).toBe(4);
  });

  it('returns medium risk for score 8-12', () => {
    const result = assessRisk({ scope_clarity: 3, tech_familiarity: 3, deadline_pressure: 3, client_relationship: 3 });
    expect(result.risk_level).toBe('medium');
    expect(result.overall_risk_score).toBe(12);
  });

  it('returns high risk for score 13-16', () => {
    const result = assessRisk({ scope_clarity: 4, tech_familiarity: 4, deadline_pressure: 3, client_relationship: 3 });
    expect(result.risk_level).toBe('high');
    expect(result.overall_risk_score).toBe(14);
  });

  it('returns critical risk for score 17-20', () => {
    const result = assessRisk({ scope_clarity: 5, tech_familiarity: 5, deadline_pressure: 5, client_relationship: 5 });
    expect(result.risk_level).toBe('critical');
    expect(result.overall_risk_score).toBe(20);
  });

  it('boundary at 7 returns low', () => {
    const result = assessRisk({ scope_clarity: 2, tech_familiarity: 2, deadline_pressure: 2, client_relationship: 1 });
    expect(result.risk_level).toBe('low');
    expect(result.overall_risk_score).toBe(7);
  });

  it('boundary at 8 returns medium', () => {
    const result = assessRisk({ scope_clarity: 2, tech_familiarity: 2, deadline_pressure: 2, client_relationship: 2 });
    expect(result.risk_level).toBe('medium');
    expect(result.overall_risk_score).toBe(8);
  });

  it('boundary at 16 returns high', () => {
    const result = assessRisk({ scope_clarity: 4, tech_familiarity: 4, deadline_pressure: 4, client_relationship: 4 });
    expect(result.risk_level).toBe('high');
    expect(result.overall_risk_score).toBe(16);
  });

  it('boundary at 17 returns critical', () => {
    const result = assessRisk({ scope_clarity: 5, tech_familiarity: 4, deadline_pressure: 4, client_relationship: 4 });
    expect(result.risk_level).toBe('critical');
    expect(result.overall_risk_score).toBe(17);
  });
});

describe('resolveBufferForRiskLevel', () => {
  const defaults = { low: 5, medium: 15, high: 25, critical: 40 };

  it('returns 5% for low risk', () => {
    expect(resolveBufferForRiskLevel('low', defaults)).toBe(5);
  });

  it('returns 15% for medium risk', () => {
    expect(resolveBufferForRiskLevel('medium', defaults)).toBe(15);
  });

  it('returns 25% for high risk', () => {
    expect(resolveBufferForRiskLevel('high', defaults)).toBe(25);
  });

  it('returns 40% for critical risk', () => {
    expect(resolveBufferForRiskLevel('critical', defaults)).toBe(40);
  });
});
