import { renderHook, waitFor } from '@testing-library/react-native';
import { useState, useEffect, useRef } from 'react';

interface FeatureInput {
  name: string;
  hours: string;
  complexity: 'low' | 'medium' | 'high';
}

interface MockFeature {
  name: string;
  hours: number;
  complexity: 'low' | 'medium' | 'high';
}

interface MockRisk {
  scope_clarity: number;
  tech_familiarity: number;
  deadline_pressure: number;
  client_relationship: number;
}

/** Exact copy of the data-loading effect from estimate/[projectId].tsx */
function useLoadExistingData(
  existingFeatures: MockFeature[] | undefined,
  existingRisk: MockRisk | undefined | null,
) {
  const dataLoaded = useRef(false);
  const [features, setFeatures] = useState<FeatureInput[]>([
    { name: '', hours: '', complexity: 'medium' },
  ]);
  const [risk, setRisk] = useState({
    scope_clarity: 3,
    tech_familiarity: 3,
    deadline_pressure: 3,
    client_relationship: 3,
  });

  useEffect(() => {
    if (dataLoaded.current) return;
    if (existingFeatures === undefined || existingRisk === undefined) return;

    const hasFeatures = existingFeatures && existingFeatures.length > 0;
    const hasRisk = existingRisk != null;
    if (!hasFeatures && !hasRisk) return;

    dataLoaded.current = true;
    if (hasFeatures) {
      setFeatures(
        existingFeatures.map((f) => ({
          name: f.name,
          hours: String(f.hours),
          complexity: f.complexity,
        })),
      );
    }
    if (hasRisk) {
      setRisk({
        scope_clarity: existingRisk.scope_clarity,
        tech_familiarity: existingRisk.tech_familiarity,
        deadline_pressure: existingRisk.deadline_pressure,
        client_relationship: existingRisk.client_relationship,
      });
    }
  }, [existingFeatures, existingRisk]);

  return { features, risk };
}

const mockFeatures: MockFeature[] = [
  { name: 'Feature 1', hours: 10, complexity: 'medium' },
];
const mockRisk: MockRisk = {
  scope_clarity: 2,
  tech_familiarity: 3,
  deadline_pressure: 4,
  client_relationship: 2,
};

describe('data loading race condition', () => {
  it('loads both features and risk when both arrive simultaneously', async () => {
    const { result } = await renderHook(() =>
      useLoadExistingData(mockFeatures, mockRisk),
    );

    await waitFor(() => {
      expect(result.current.features).toHaveLength(1);
      expect(result.current.features[0].name).toBe('Feature 1');
      expect(result.current.risk.scope_clarity).toBe(2);
    });
  });

  it('loads nothing when both are still loading (undefined)', async () => {
    const { result } = await renderHook(() =>
      useLoadExistingData(undefined, undefined),
    );

    await waitFor(() => {
      expect(result.current.features[0].name).toBe('');
      expect(result.current.risk.scope_clarity).toBe(3);
    });
  });

  it('FIX VERIFICATION: features arrive before risk — ambos carregam corretamente', async () => {
    const { result, rerender } = await renderHook(
      ({ ef, er }: { ef: MockFeature[] | undefined; er: MockRisk | undefined | null }) =>
        useLoadExistingData(ef, er),
      { initialProps: { ef: undefined as MockFeature[] | undefined, er: undefined as MockRisk | undefined | null } },
    );

    // Phase 1: both loading — nada carregado
    expect(result.current.features[0].name).toBe('');
    expect(result.current.risk.scope_clarity).toBe(3);

    // Phase 2: features chegam, mas risk ainda undefined
    rerender({ ef: mockFeatures, er: undefined });

    // Com o fix, o efeito espera o risk → features NÃO são carregadas
    await waitFor(() => {
      expect(result.current.features[0].name).toBe('');
    });

    // Phase 3: risk chega → ambos carregam
    rerender({ ef: mockFeatures, er: mockRisk });

    await waitFor(() => {
      expect(result.current.features[0].name).toBe('Feature 1');
      expect(result.current.risk.scope_clarity).toBe(2);
      expect(result.current.risk.deadline_pressure).toBe(4);
    });
  });
});
