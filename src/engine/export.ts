import type { CalculationResult, Complexity } from '@/types';

export interface ExportInput {
  projectName: string;
  clientName: string;
  features: Array<{ name: string; hours: number; complexity: Complexity }>;
  result: CalculationResult;
  currency: string;
  riskFactors: {
    scope_clarity: number;
    tech_familiarity: number;
    deadline_pressure: number;
    client_relationship: number;
  };
}

function sym(c: string): string {
  const map: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', BRL: 'R$' };
  return map[c] ?? '$';
}

export function formatCSV(input: ExportInput): string {
  const s = sym(input.currency);
  const lines: string[] = [];

  lines.push('Freelance Estimator - Relatório de Estimativa');
  lines.push(`Projeto,${input.projectName}`);
  lines.push(`Cliente,${input.clientName}`);
  lines.push('');

  lines.push('Funcionalidades,Horas,Complexidade');
  for (const f of input.features) {
    if (!f.name.trim() || f.hours <= 0) continue;
    lines.push(`${f.name},${f.hours.toFixed(1)},${f.complexity}`);
  }
  lines.push('');

  lines.push('Métrica,Valor');
  lines.push(`Horas Totais,${input.result.total_hours.toFixed(1)}`);
  lines.push(`Horas de Margem (${input.result.buffer_percent}%),${input.result.buffer_hours.toFixed(1)}`);
  lines.push(`Total com Margem,${input.result.total_hours_with_buffer.toFixed(1)}`);
  lines.push(`Valor da Hora,${s}${input.result.hourly_rate.toFixed(2)}`);
  lines.push(`Valor Base,${s}${input.result.base_value.toFixed(2)}`);
  lines.push(`Contingência,${s}${input.result.contingency_value.toFixed(2)}`);
  lines.push(`Valor Recomendado,${s}${input.result.recommended_value.toFixed(2)}`);
  lines.push(`Taxa Horária Efetiva,${s}${input.result.effective_hourly_rate.toFixed(2)}/h`);
  lines.push(`Nível de Risco,${input.result.risk_level}`);

  return lines.join('\n');
}

export function formatText(input: ExportInput): string {
  const s = sym(input.currency);
  const lines: string[] = [];

  lines.push('=== FREELANCE ESTIMATOR ===');
  lines.push(`Projeto: ${input.projectName}`);
  lines.push(`Cliente: ${input.clientName}`);
  lines.push('');

  lines.push('--- Funcionalidades ---');
  for (const f of input.features) {
    if (!f.name.trim() || f.hours <= 0) continue;
    lines.push(`  ${f.name}: ${f.hours.toFixed(1)}h (${f.complexity})`);
  }
  lines.push('');

  lines.push('--- Resultado ---');
  lines.push(`Horas Totais: ${input.result.total_hours.toFixed(1)}h`);
  lines.push(`Horas de Margem (${input.result.buffer_percent}%): ${input.result.buffer_hours.toFixed(1)}h`);
  lines.push(`Total com Margem: ${input.result.total_hours_with_buffer.toFixed(1)}h`);
  lines.push(`Valor da Hora: ${s}${input.result.hourly_rate.toFixed(2)}`);
  lines.push(`Valor Base: ${s}${input.result.base_value.toFixed(2)}`);
  lines.push(`Contingência: ${s}${input.result.contingency_value.toFixed(2)}`);
  lines.push(`Valor Recomendado: ${s}${input.result.recommended_value.toFixed(2)}`);
  lines.push(`Taxa Horária Efetiva: ${s}${input.result.effective_hourly_rate.toFixed(2)}/h`);
  lines.push(`Nível de Risco: ${input.result.risk_level}`);

  return lines.join('\n');
}

export function formatHTML(input: ExportInput): string {
  const s = sym(input.currency);
  const featureRows = input.features
    .filter((f) => f.name.trim() && f.hours > 0)
    .map(
      (f) =>
        `<tr><td>${escapeHTML(f.name)}</td><td>${f.hours.toFixed(1)}h</td><td>${f.complexity}</td></tr>`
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

<h2>Funcionalidades</h2>
<table>
<tr><th>Nome</th><th>Horas</th><th>Complexidade</th></tr>
${featureRows}
</table>

<h2>Resultado</h2>
<table class="result">
<tr><td>Horas Totais</td><td>${input.result.total_hours.toFixed(1)}h</td></tr>
<tr><td>Horas de Margem (${input.result.buffer_percent}%)</td><td>${input.result.buffer_hours.toFixed(1)}h</td></tr>
<tr><td>Total com Margem</td><td>${input.result.total_hours_with_buffer.toFixed(1)}h</td></tr>
<tr><td>Valor da Hora</td><td>${s}${input.result.hourly_rate.toFixed(2)}</td></tr>
<tr><td>Valor Base</td><td>${s}${input.result.base_value.toFixed(2)}</td></tr>
<tr><td>Contingência</td><td>${s}${input.result.contingency_value.toFixed(2)}</td></tr>
<tr><td style="font-weight:700;font-size:16px">Valor Recomendado</td><td style="font-weight:700;font-size:16px;color:#2563eb">${s}${input.result.recommended_value.toFixed(2)}</td></tr>
<tr><td>Taxa Horária Efetiva</td><td>${s}${input.result.effective_hourly_rate.toFixed(2)}/h</td></tr>
<tr><td>Nível de Risco</td><td>${input.result.risk_level}</td></tr>
</table>
</body>
</html>`;
}

function escapeHTML(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
