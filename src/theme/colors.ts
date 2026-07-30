export interface Theme {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  primaryText: string;
  border: string;
  error: string;
  success: string;
  warning: string;
}

export const lightColors: Theme = {
  background: '#FFFFFF',
  surface: '#F3F4F6',
  text: '#111827',
  textSecondary: '#6B7280',
  primary: '#3B82F6',
  primaryText: '#FFFFFF',
  border: '#E5E7EB',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
};

export const darkColors: Theme = {
  background: '#0F172A',
  surface: '#1E293B',
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  primary: '#60A5FA',
  primaryText: '#0F172A',
  border: '#334155',
  error: '#F87171',
  success: '#34D399',
  warning: '#FBBF24',
};
