import { useSQLiteContext } from 'expo-sqlite';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import type { EstimateVersion, EstimateFeature, RiskFactorResponses, Complexity, RiskLevel } from '@/types';

export function useEstimateVersions(projectId: number) {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['estimates', projectId],
    queryFn: async () => {
      return db.getAllAsync<EstimateVersion>(
        'SELECT * FROM estimate_versions WHERE project_id = ? ORDER BY version_number DESC',
        projectId
      );
    },
  });
}

export function useEstimateVersion(versionId: number) {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['estimates', 'version', versionId],
    queryFn: async () => {
      return db.getFirstAsync<EstimateVersion>('SELECT * FROM estimate_versions WHERE id = ?', versionId);
    },
  });
}

export function useCreateEstimateVersion() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      project_id: number;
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
    }) => {
      const lastVersion = await db.getFirstAsync<{ max_version: number }>(
        'SELECT COALESCE(MAX(version_number), 0) as max_version FROM estimate_versions WHERE project_id = ?',
        params.project_id
      );
      const versionNumber = (lastVersion?.max_version ?? 0) + 1;

      const result = await db.runAsync(
        `INSERT INTO estimate_versions 
          (project_id, version_number, total_hours, buffer_hours, buffer_percent, 
           total_hours_with_buffer, hourly_rate, base_value, contingency_value, 
           recommended_value, effective_hourly_rate, risk_level, feature_complexity, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params.project_id,
        versionNumber,
        params.total_hours,
        params.buffer_hours,
        params.buffer_percent,
        params.total_hours_with_buffer,
        params.hourly_rate,
        params.base_value,
        params.contingency_value,
        params.recommended_value,
        params.effective_hourly_rate,
        params.risk_level,
        params.feature_complexity,
        params.notes
      );
      return result.lastInsertRowId;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['estimates', variables.project_id] });
      queryClient.invalidateQueries({ queryKey: ['projects', variables.project_id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useFeatures(estimateVersionId: number) {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['features', estimateVersionId],
    queryFn: async () => {
      return db.getAllAsync<EstimateFeature>(
        'SELECT * FROM estimate_features WHERE estimate_version_id = ? ORDER BY sort_order',
        estimateVersionId
      );
    },
  });
}

export function useSaveFeatures() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      estimate_version_id: number;
      project_id: number;
      features: Array<{ name: string; hours: number; complexity: Complexity }>;
    }) => {
      await db.runAsync('DELETE FROM estimate_features WHERE estimate_version_id = ?', params.estimate_version_id);

      for (let i = 0; i < params.features.length; i++) {
        const f = params.features[i];
        await db.runAsync(
          'INSERT INTO estimate_features (estimate_version_id, sort_order, name, hours, complexity) VALUES (?, ?, ?, ?, ?)',
          params.estimate_version_id,
          i,
          f.name,
          f.hours,
          f.complexity
        );
      }
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['features', variables.estimate_version_id] });
      queryClient.invalidateQueries({ queryKey: ['estimates', variables.project_id] });
      queryClient.invalidateQueries({ queryKey: ['estimates', 'version', variables.estimate_version_id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useRiskResponses(estimateVersionId: number) {
  const db = useSQLiteContext();

  return useQuery({
    queryKey: ['risk', estimateVersionId],
    queryFn: async () => {
      return db.getFirstAsync<RiskFactorResponses>(
        'SELECT * FROM risk_factor_responses WHERE estimate_version_id = ?',
        estimateVersionId
      );
    },
  });
}

export function useUpsertRiskResponses() {
  const db = useSQLiteContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      estimate_version_id: number;
      project_id: number;
      scope_clarity: number;
      tech_familiarity: number;
      deadline_pressure: number;
      client_relationship: number;
      overall_risk_score: number | null;
    }) => {
      await db.runAsync(
        `INSERT INTO risk_factor_responses 
          (estimate_version_id, scope_clarity, tech_familiarity, deadline_pressure, client_relationship, overall_risk_score)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(estimate_version_id) DO UPDATE SET
          scope_clarity = excluded.scope_clarity,
          tech_familiarity = excluded.tech_familiarity,
          deadline_pressure = excluded.deadline_pressure,
          client_relationship = excluded.client_relationship,
          overall_risk_score = excluded.overall_risk_score,
          updated_at = strftime('%s', 'now')`,
        params.estimate_version_id,
        params.scope_clarity,
        params.tech_familiarity,
        params.deadline_pressure,
        params.client_relationship,
        params.overall_risk_score
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['risk', variables.estimate_version_id] });
      queryClient.invalidateQueries({ queryKey: ['estimates', variables.project_id] });
      queryClient.invalidateQueries({ queryKey: ['estimates', 'version', variables.estimate_version_id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
