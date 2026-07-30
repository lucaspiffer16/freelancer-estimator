export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type Complexity = 'low' | 'medium' | 'high';
export type ThemeMode = 'light' | 'dark' | 'system';
export type Currency = 'USD' | 'EUR' | 'GBP' | 'BRL';

export interface Category {
  id: number;
  name: string;
  usages: number;
}

export interface Project {
  id: number;
  name: string;
  client_name: string;
  category_id: number | null;
  currency: Currency;
  created_at: number;
  updated_at: number;
}

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  BRL: 'R$',
};

export interface EstimateVersion {
  id: number;
  project_id: number;
  version_number: number;
  total_hours: number;
  buffer_hours: number;
  buffer_percent: number;
  total_hours_with_buffer: number;
  hourly_rate: number;
  base_value: number;
  contingency_value: number;
  recommended_value: number;
  effective_hourly_rate: number;
  risk_level: RiskLevel;
  feature_complexity: Complexity;
  notes: string;
  created_at: number;
}

export interface EstimateFeature {
  id: number;
  estimate_version_id: number;
  sort_order: number;
  name: string;
  hours: number;
  complexity: Complexity;
}

export interface RiskFactorResponses {
  id: number;
  estimate_version_id: number;
  scope_clarity: number;
  tech_familiarity: number;
  deadline_pressure: number;
  client_relationship: number;
  overall_risk_score: number | null;
  created_at: number;
  updated_at: number;
}

export interface Setting {
  key: string;
  value: string;
  updated_at: number;
}

export interface DashboardStats {
  project_count: number;
  average_ticket: number | null;
  recent_projects: Array<{
    id: number;
    name: string;
    client_name: string;
    currency: Currency;
    created_at: number;
    recommended_value: number;
    risk_level: RiskLevel;
  }>;
}

export interface CalculationInput {
  features: Array<{ hours: number; complexity: Complexity }>;
  hourly_rate: number;
  complexity_low_mult: number;
  complexity_medium_mult: number;
  complexity_high_mult: number;
  buffer_percent: number;
  contingency_percent: number;
}

export interface CalculationResult {
  total_hours: number;
  buffer_hours: number;
  buffer_percent: number;
  total_hours_with_buffer: number;
  hourly_rate: number;
  base_value: number;
  contingency_value: number;
  recommended_value: number;
  effective_hourly_rate: number;
  risk_level: RiskLevel;
}

export interface RiskAssessmentInput {
  scope_clarity: number;
  tech_familiarity: number;
  deadline_pressure: number;
  client_relationship: number;
}

export interface RiskAssessmentResult {
  overall_risk_score: number;
  risk_level: RiskLevel;
}
