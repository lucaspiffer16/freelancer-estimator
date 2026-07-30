import { formatCSV, formatText, formatHTML, type ExportInput } from './export';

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
  riskFactors: { scope_clarity: 3, tech_familiarity: 3, deadline_pressure: 3, client_relationship: 3 },
};

describe('formatCSV', () => {
  it('includes project and client name', () => {
    const csv = formatCSV(sample);
    expect(csv).toContain('Site Portfólio');
    expect(csv).toContain('Maria Silva');
  });

  it('includes feature rows', () => {
    const csv = formatCSV(sample);
    expect(csv).toContain('Header,4.0,low');
    expect(csv).toContain('Integração API,16.0,high');
  });

  it('includes all metric labels', () => {
    const csv = formatCSV(sample);
    expect(csv).toContain('Horas Totais');
    expect(csv).toContain('Valor Recomendado');
    expect(csv).toContain('Nível de Risco');
  });

  it('skips features with empty name', () => {
    const csv = formatCSV({
      ...sample,
      features: [...sample.features, { name: '', hours: 8, complexity: 'medium' as const }],
    });
    expect(csv).not.toContain(',8.0,medium');
  });

  it('skips features with zero hours', () => {
    const csv = formatCSV({
      ...sample,
      features: [...sample.features, { name: 'Extra', hours: 0, complexity: 'medium' as const }],
    });
    expect(csv).not.toContain('Extra,0.0');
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

  it('includes features section', () => {
    const text = formatText(sample);
    expect(text).toContain('Header: 4.0h (low)');
    expect(text).toContain('Integração API: 16.0h (high)');
  });

  it('includes all result metrics', () => {
    const text = formatText(sample);
    expect(text).toContain('Valor Recomendado');
    expect(text).toContain('R$2530.00');
  });
});

describe('formatHTML', () => {
  it('includes project name as heading', () => {
    const html = formatHTML(sample);
    expect(html).toContain('<h1>Site Portfólio</h1>');
  });

  it('includes client name', () => {
    const html = formatHTML(sample);
    expect(html).toContain('Maria Silva');
  });

  it('includes feature table rows', () => {
    const html = formatHTML(sample);
    expect(html).toContain('<td>Header</td>');
    expect(html).toContain('Integração API');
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
});
