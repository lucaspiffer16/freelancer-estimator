import { formatCSV, formatText, formatHTML, type ExportInput } from './export';

const ptLabels = {
  reportTitle: 'Freelance Estimator - Relatório de Estimativa',
  project: 'Projeto',
  client: 'Cliente',
  features: 'Funcionalidades',
  hours: 'Horas',
  complexity: 'Complexidade',
  metric: 'Métrica',
  value: 'Valor',
  totalHours: 'Horas Totais',
  bufferHours: 'Horas de Margem',
  totalWithBuffer: 'Total com Margem',
  hourlyRate: 'Valor da Hora',
  baseValue: 'Valor Base',
  contingency: 'Contingência',
  recommendedValue: 'Valor Recomendado',
  effectiveRate: 'Taxa Horária Efetiva',
  riskLevel: 'Nível de Risco',
  low: 'Baixo',
  medium: 'Médio',
  high: 'Alto',
  critical: 'Crítico',
};

const sample: ExportInput = {
  projectName: 'Site Portfólio',
  clientName: 'Maria Silva',
  features: [
    { name: 'Header', hours: 4, complexity: 'low' },
    { name: 'Integração API', hours: 16, complexity: 'high' },
  ],
  result: {
    total_hours: 20,
    buffer_hours: 3,
    buffer_percent: 15,
    total_hours_with_buffer: 23,
    hourly_rate: 100,
    base_value: 2300,
    contingency_value: 230,
    recommended_value: 2530,
    effective_hourly_rate: 126.5,
    risk_level: 'medium',
  },
  currency: 'BRL',
  labels: ptLabels,
};

describe('formatCSV', () => {
  it('includes project and client name', () => {
    const csv = formatCSV(sample);
    expect(csv).toContain('Site Portfólio');
    expect(csv).toContain('Maria Silva');
  });

  it('includes feature rows with translated complexity', () => {
    const csv = formatCSV(sample);
    expect(csv).toContain('Header,4.0,Baixo');
    expect(csv).toContain('Integração API,16.0,Alto');
  });

  it('includes translated metric labels', () => {
    const csv = formatCSV(sample);
    expect(csv).toContain('Horas Totais');
    expect(csv).toContain('Valor Recomendado');
    expect(csv).toContain('Médio');
  });

  it('skips features with empty name', () => {
    const csv = formatCSV({
      ...sample,
      features: [...sample.features, { name: '', hours: 8, complexity: 'medium' as const }],
    });
    expect(csv).not.toContain(',8.0,Médio');
  });

  it('skips features with zero hours', () => {
    const csv = formatCSV({
      ...sample,
      features: [...sample.features, { name: 'Extra', hours: 0, complexity: 'medium' as const }],
    });
    expect(csv).not.toContain('Extra');
  });

  it('uses BRL symbol', () => {
    const csv = formatCSV(sample);
    expect(csv).toContain('R$');
  });

  it('uses USD symbol', () => {
    const csv = formatCSV({ ...sample, currency: 'USD' });
    expect(csv).toContain('$');
  });
});

describe('formatText', () => {
  it('includes project header', () => {
    const text = formatText(sample);
    expect(text).toContain('FREELANCE ESTIMATOR');
    expect(text).toContain('Site Portfólio');
    expect(text).toContain('Maria Silva');
  });

  it('includes features with translated complexity', () => {
    const text = formatText(sample);
    expect(text).toContain('Header: 4.0h (Baixo)');
    expect(text).toContain('Integração API: 16.0h (Alto)');
  });

  it('includes translated result metrics', () => {
    const text = formatText(sample);
    expect(text).toContain('Valor Recomendado');
    expect(text).toContain('R$2530.00');
    expect(text).toContain('Médio');
  });
});

describe('formatHTML', () => {
  it('includes project name as heading', () => {
    const html = formatHTML(sample);
    expect(html).toContain('Site Portfólio');
  });

  it('includes client name', () => {
    const html = formatHTML(sample);
    expect(html).toContain('Maria Silva');
  });

  it('includes translated feature table rows', () => {
    const html = formatHTML(sample);
    expect(html).toContain('Baixo');
    expect(html).toContain('Alto');
  });

  it('includes recommended value', () => {
    const html = formatHTML(sample);
    expect(html).toContain('R$2530.00');
  });

  it('escapes HTML in user input', () => {
    const html = formatHTML({
      ...sample,
      projectName: '<script>alert("xss")</script>',
    });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('includes valid doctype and structure', () => {
    const html = formatHTML(sample);
    expect(html).toMatch(/^<!DOCTYPE html>/);
    expect(html).toContain('</html>');
  });

  it('uses translated risk level', () => {
    const html = formatHTML(sample);
    expect(html).toContain('Médio');
  });
});
