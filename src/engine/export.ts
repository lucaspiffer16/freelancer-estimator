import type { CalculationResult, Complexity } from '@/types';

export interface ExportLabels {
  reportTitle: string;
  project: string;
  client: string;
  features: string;
  hours: string;
  complexity: string;
  metric: string;
  value: string;
  totalHours: string;
  bufferHours: string;
  totalWithBuffer: string;
  hourlyRate: string;
  baseValue: string;
  contingency: string;
  recommendedValue: string;
  effectiveRate: string;
  riskLevel: string;
  low: string;
  medium: string;
  high: string;
  critical: string;
}

export interface ExportInput {
  projectName: string;
  clientName: string;
  features: Array<{ name: string; hours: number; complexity: Complexity }>;
  result: CalculationResult;
  currency: string;
  labels: ExportLabels;
}

function sym(c: string): string {
  const map: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', BRL: 'R$' };
  return map[c] ?? '$';
}

function complexityLabel(c: Complexity, labels: ExportLabels): string {
  const map: Record<Complexity, string> = {
    low: labels.low,
    medium: labels.medium,
    high: labels.high,
  };
  return map[c];
}

function riskLevelLabel(level: string, labels: ExportLabels): string {
  const map: Record<string, string> = {
    low: labels.low,
    medium: labels.medium,
    high: labels.high,
    critical: labels.critical,
  };
  return map[level] ?? level;
}

export function formatCSV(input: ExportInput): string {
  const { labels } = input;
  const s = sym(input.currency);
  const lines: string[] = [];

  lines.push(`${labels.reportTitle}`);
  lines.push(`${labels.project},${input.projectName}`);
  lines.push(`${labels.client},${input.clientName}`);
  lines.push('');

  lines.push(`${labels.features},${labels.hours},${labels.complexity}`);
  for (const f of input.features) {
    if (!f.name.trim() || f.hours <= 0) continue;
    lines.push(`${f.name},${f.hours.toFixed(1)},${complexityLabel(f.complexity, labels)}`);
  }
  lines.push('');

  lines.push(`${labels.metric},${labels.value}`);
  lines.push(`${labels.totalHours},${input.result.total_hours.toFixed(1)}`);
  lines.push(`${labels.bufferHours} (${input.result.buffer_percent}%),${input.result.buffer_hours.toFixed(1)}`);
  lines.push(`${labels.totalWithBuffer},${input.result.total_hours_with_buffer.toFixed(1)}`);
  lines.push(`${labels.hourlyRate},${s}${input.result.hourly_rate.toFixed(2)}`);
  lines.push(`${labels.baseValue},${s}${input.result.base_value.toFixed(2)}`);
  lines.push(`${labels.contingency},${s}${input.result.contingency_value.toFixed(2)}`);
  lines.push(`${labels.recommendedValue},${s}${input.result.recommended_value.toFixed(2)}`);
  lines.push(`${labels.effectiveRate},${s}${input.result.effective_hourly_rate.toFixed(2)}/h`);
  lines.push(`${labels.riskLevel},${riskLevelLabel(input.result.risk_level, labels)}`);

  return lines.join('\n');
}

export function formatText(input: ExportInput): string {
  const { labels } = input;
  const s = sym(input.currency);
  const lines: string[] = [];

  lines.push(`=== ${labels.reportTitle.toUpperCase()} ===`);
  lines.push(`${labels.project}: ${input.projectName}`);
  lines.push(`${labels.client}: ${input.clientName}`);
  lines.push('');

  lines.push(`--- ${labels.features} ---`);
  for (const f of input.features) {
    if (!f.name.trim() || f.hours <= 0) continue;
    lines.push(`  ${f.name}: ${f.hours.toFixed(1)}h (${complexityLabel(f.complexity, labels)})`);
  }
  lines.push('');

  lines.push(`--- ${labels.metric} ---`);
  lines.push(`${labels.totalHours}: ${input.result.total_hours.toFixed(1)}h`);
  lines.push(`${labels.bufferHours} (${input.result.buffer_percent}%): ${input.result.buffer_hours.toFixed(1)}h`);
  lines.push(`${labels.totalWithBuffer}: ${input.result.total_hours_with_buffer.toFixed(1)}h`);
  lines.push(`${labels.hourlyRate}: ${s}${input.result.hourly_rate.toFixed(2)}`);
  lines.push(`${labels.baseValue}: ${s}${input.result.base_value.toFixed(2)}`);
  lines.push(`${labels.contingency}: ${s}${input.result.contingency_value.toFixed(2)}`);
  lines.push(`${labels.recommendedValue}: ${s}${input.result.recommended_value.toFixed(2)}`);
  lines.push(`${labels.effectiveRate}: ${s}${input.result.effective_hourly_rate.toFixed(2)}/h`);
  lines.push(`${labels.riskLevel}: ${riskLevelLabel(input.result.risk_level, labels)}`);

  return lines.join('\n');
}

export function formatHTML(input: ExportInput): string {
  const { labels } = input;
  const s = sym(input.currency);
  const featureRows = input.features
    .filter((f) => f.name.trim() && f.hours > 0)
    .map(
      (f) =>
        `<tr><td>${escapeHTML(f.name)}</td><td>${f.hours.toFixed(1)}h</td><td>${escapeHTML(complexityLabel(f.complexity, labels))}</td></tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  body { font-family: -apple-system, sans-serif; padding: 24px; color: #1a1a1a; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  h2 { font-size: 16px; color: #555; margin-top: 24px; }
  .info { color: #666; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #ddd; }
  th { font-weight: 600; background: #f5f5f5; }
  .result td:first-child { font-weight: 500; }
  .result td:last-child { text-align: right; font-weight: 600; }
  .total { font-size: 18px; color: #2563eb; }
</style>
</head>
<body>
<h1>${escapeHTML(input.projectName)}</h1>
<p class="info">${escapeHTML(input.clientName)}</p>

<h2>${escapeHTML(labels.features)}</h2>
<table>
<tr><th>${escapeHTML(labels.features)}</th><th>${escapeHTML(labels.hours)}</th><th>${escapeHTML(labels.complexity)}</th></tr>
${featureRows}
</table>

<h2>${escapeHTML(labels.metric)}</h2>
<table class="result">
<tr><td>${escapeHTML(labels.totalHours)}</td><td>${input.result.total_hours.toFixed(1)}h</td></tr>
<tr><td>${escapeHTML(labels.bufferHours)} (${input.result.buffer_percent}%)</td><td>${input.result.buffer_hours.toFixed(1)}h</td></tr>
<tr><td>${escapeHTML(labels.totalWithBuffer)}</td><td>${input.result.total_hours_with_buffer.toFixed(1)}h</td></tr>
<tr><td>${escapeHTML(labels.hourlyRate)}</td><td>${s}${input.result.hourly_rate.toFixed(2)}</td></tr>
<tr><td>${escapeHTML(labels.baseValue)}</td><td>${s}${input.result.base_value.toFixed(2)}</td></tr>
<tr><td>${escapeHTML(labels.contingency)}</td><td>${s}${input.result.contingency_value.toFixed(2)}</td></tr>
<tr><td style="font-weight:700;font-size:16px">${escapeHTML(labels.recommendedValue)}</td><td style="font-weight:700;font-size:16px;color:#2563eb">${s}${input.result.recommended_value.toFixed(2)}</td></tr>
<tr><td>${escapeHTML(labels.effectiveRate)}</td><td>${s}${input.result.effective_hourly_rate.toFixed(2)}/h</td></tr>
<tr><td>${escapeHTML(labels.riskLevel)}</td><td>${escapeHTML(riskLevelLabel(input.result.risk_level, labels))}</td></tr>
</table>
</body>
</html>`;
}

function escapeHTML(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
