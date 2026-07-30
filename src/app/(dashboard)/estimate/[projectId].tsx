import { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Calculator, PlusCircle, FloppyDisk, X, ShareNetwork, FileCsv, Copy } from 'phosphor-react-native';

import { Spacing } from '@/constants/theme';
import { useStyles, useTheme } from '@/theme';
import { useProject } from '@/db/projects';
import { useSettings } from '@/db/settings';
import {
  useCreateEstimateVersion,
  useSaveFeatures,
  useUpsertRiskResponses,
  useEstimateVersions,
  useFeatures,
  useRiskResponses,
} from '@/db/estimates';
import { calculateEstimate, assessRisk, resolveBufferForRiskLevel, formatCSV, formatText, formatHTML } from '@/engine';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import { File, Paths } from 'expo-file-system';
import type { Complexity } from '@/types';
import { CURRENCY_SYMBOLS } from '@/types';

interface FeatureInput {
  name: string;
  hours: string;
  complexity: Complexity;
}

const RISK_COLORS = ['#10B981', '#34D399', '#F59E0B', '#F97316', '#EF4444'];
const RISK_LABELS_KEYS = ['risk.very_favorable', 'risk.favorable', 'risk.neutral', 'risk.unfavorable', 'risk.very_unfavorable'];

export default function EstimateScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: project } = useProject(Number(projectId));
  const { data: settings } = useSettings();
  const createVersion = useCreateEstimateVersion();
  const saveFeatures = useSaveFeatures();
  const upsertRisk = useUpsertRiskResponses();

  const { data: versions } = useEstimateVersions(Number(projectId));
  const latestVersion = versions && versions.length > 0 ? versions[0] : null;
  const { data: existingFeatures } = useFeatures(latestVersion?.id ?? 0);
  const { data: existingRisk } = useRiskResponses(latestVersion?.id ?? 0);
  const dataLoaded = useRef(false);

  const navigation = useNavigation();

  useEffect(() => {
    if (project?.name) {
      navigation.setOptions({ title: project.name });
    }
  }, [project?.name, navigation]);

  const [features, setFeatures] = useState<FeatureInput[]>([
    { name: '', hours: '', complexity: 'medium' },
  ]);
  const [risk, setRisk] = useState({ scope_clarity: 3, tech_familiarity: 3, deadline_pressure: 3, client_relationship: 3 });
  const [result, setResult] = useState<Awaited<ReturnType<typeof calculateEstimate>> | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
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
        }))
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
  /* eslint-enable react-hooks/set-state-in-effect */

  const sym = project ? (CURRENCY_SYMBOLS[project.currency] ?? '$') : '$';

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: Spacing.three, paddingBottom: Spacing.six },
    title: { fontSize: 24, fontWeight: '700', color: t.text, marginBottom: Spacing.four },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text, marginTop: Spacing.four, marginBottom: Spacing.three },
    input: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 8,
      padding: 10,
      fontSize: 14,
      color: t.text,
      flex: 1,
    },
    row: { flexDirection: 'row', gap: Spacing.two, alignItems: 'center', marginBottom: Spacing.two },
    smallInput: {
      width: 70,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 8,
      padding: 10,
      fontSize: 14,
      color: t.text,
    },
    hoursWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 8,
    },
    hoursInput: {
      width: 50,
      padding: 10,
      fontSize: 14,
      color: t.text,
    },
    hoursSuffix: {
      paddingRight: 10,
      fontSize: 14,
      color: t.textSecondary,
      fontWeight: '600',
    },
    picker: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 8,
      padding: 10,
      minWidth: 80,
    },
    pickerText: { fontSize: 14, color: t.text },
    addButton: { paddingVertical: Spacing.two, marginTop: Spacing.one },
    addButtonText: { color: t.primary, fontSize: 14, fontWeight: '600' },
    calcButton: {
      backgroundColor: t.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: Spacing.four,
    },
    calcButtonText: { color: t.primaryText, fontSize: 16, fontWeight: '600' },
    resultCard: {
      backgroundColor: t.surface,
      borderRadius: 12,
      padding: Spacing.three,
      marginTop: Spacing.three,
      borderWidth: 1,
      borderColor: t.border,
    },
    resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.one },
    resultLabel: { fontSize: 14, color: t.textSecondary },
    resultValue: { fontSize: 14, color: t.text, fontWeight: '600' },
    riskRow: { marginBottom: Spacing.three },
    riskLabel: { fontSize: 14, color: t.text, marginBottom: Spacing.two },
    riskSlider: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    riskDot: {
      flex: 1,
      height: 36,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    riskDotActive: {
      borderWidth: 2,
      borderColor: t.text,
    },
    riskDotText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
    riskLegend: { fontSize: 11, color: t.textSecondary, marginTop: Spacing.one, textAlign: 'center' },
    saveButton: {
      backgroundColor: t.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: Spacing.three,
    },
    saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
    exportButton: {
      paddingVertical: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: Spacing.one,
      backgroundColor: t.surface,
    },
    exportButtonText: { fontSize: 13, color: t.textSecondary, fontWeight: '500' },
  }));

  const complexityOptions: Complexity[] = ['low', 'medium', 'high'];

  const addFeature = () => {
    setFeatures([...features, { name: '', hours: '', complexity: 'medium' }]);
  };

  const updateFeature = (index: number, field: keyof FeatureInput, value: string | Complexity) => {
    const updated = [...features];
    (updated[index] as any)[field] = value;
    setFeatures(updated);
  };

  const removeFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleCalculate = useCallback(() => {
    if (!settings) return;

    const parsedFeatures = features
      .filter((f) => f.name.trim() && Number(f.hours) > 0)
      .map((f) => ({
        name: f.name.trim(),
        hours: Number(f.hours),
        complexity: f.complexity,
      }));

    if (parsedFeatures.length === 0) return;

    const riskResult = assessRisk(risk);

    const bufferPercent = resolveBufferForRiskLevel(riskResult.risk_level, {
      low: Number(settings.buffer_low),
      medium: Number(settings.buffer_medium),
      high: Number(settings.buffer_high),
      critical: Number(settings.buffer_critical),
    });

    const calcResult = calculateEstimate({
      features: parsedFeatures,
      hourly_rate: Number(settings.hourly_rate) || 0,
      complexity_low_mult: Number(settings.complexity_low_mult) || 0.8,
      complexity_medium_mult: Number(settings.complexity_medium_mult) || 1.0,
      complexity_high_mult: Number(settings.complexity_high_mult) || 1.3,
      buffer_percent: bufferPercent,
      contingency_percent: Number(settings.contingency_percent) || 10,
    }, riskResult.risk_level);

    setResult(calcResult);
  }, [features, risk, settings]);

  const handleSave = async () => {
    if (!result || !projectId) return;

    const versionId = await createVersion.mutateAsync({
      project_id: Number(projectId),
      total_hours: result.total_hours,
      buffer_hours: result.buffer_hours,
      buffer_percent: result.buffer_percent,
      total_hours_with_buffer: result.total_hours_with_buffer,
      hourly_rate: result.hourly_rate,
      base_value: result.base_value,
      contingency_value: result.contingency_value,
      recommended_value: result.recommended_value,
      effective_hourly_rate: result.effective_hourly_rate,
      risk_level: result.risk_level,
      feature_complexity: 'medium',
      notes: '',
    });

    const validFeatures = features.filter((f) => f.name.trim() && Number(f.hours) > 0);
    await saveFeatures.mutateAsync({
      estimate_version_id: versionId,
      project_id: Number(projectId),
      features: validFeatures.map((f) => ({ name: f.name.trim(), hours: Number(f.hours), complexity: f.complexity })),
    });

    await upsertRisk.mutateAsync({
      estimate_version_id: versionId,
      project_id: Number(projectId),
      ...risk,
      overall_risk_score: assessRisk(risk).overall_risk_score,
    });

    router.back();
  };

  const buildExportInput = () => {
    const validFeatures = features.filter((f) => f.name.trim() && Number(f.hours) > 0);
    return {
      projectName: project?.name ?? '',
      clientName: project?.client_name ?? '',
      features: validFeatures.map((f) => ({ name: f.name.trim(), hours: Number(f.hours), complexity: f.complexity as Complexity })),
      result: result!,
      currency: project?.currency ?? 'USD',
      labels: {
        reportTitle: t('app.name') + ' - ' + t('estimate.result'),
        project: t('project.name'),
        client: t('project.client_name'),
        features: t('estimate.features'),
        hours: t('estimate.hours'),
        complexity: t('estimate.complexity'),
        metric: t('estimate.result'),
        value: '',
        totalHours: t('estimate.total_hours'),
        bufferHours: t('estimate.buffer_hours'),
        totalWithBuffer: t('estimate.total_with_buffer'),
        hourlyRate: t('estimate.hourly_rate'),
        baseValue: t('estimate.base_value'),
        contingency: t('estimate.contingency'),
        recommendedValue: t('estimate.recommended_value'),
        effectiveRate: t('estimate.effective_rate'),
        riskLevel: t('estimate.risk_level'),
        low: t('risk.low'),
        medium: t('risk.medium'),
        high: t('risk.high'),
        critical: t('risk.critical'),
      },
    };
  };

  const handleExportCSV = async () => {
    const input = buildExportInput();
    const csv = formatCSV(input);
    const fileName = `estimativa-${(project?.name ?? 'export').replace(/\s+/g, '_')}.csv`;
    const file = new File(Paths.cache, fileName);
    file.create({ overwrite: true });
    file.write(csv);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(file.uri, { mimeType: 'text/csv' });
    }
  };

  const handleExportPDF = async () => {
    const input = buildExportInput();
    const html = formatHTML(input);
    const { uri } = await Print.printToFileAsync({ html });
    const response = await fetch(uri);
    const buffer = await response.arrayBuffer();
    const fileName = `estimativa-${(project?.name ?? 'export').replace(/\s+/g, '_')}.pdf`;
    const file = new File(Paths.cache, fileName);
    file.create({ overwrite: true });
    file.write(new Uint8Array(buffer));
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf' });
    }
  };

  const handleCopyResult = async () => {
    const input = buildExportInput();
    const text = formatText(input);
    await Clipboard.setStringAsync(text);
  };

  const riskFactors = [
    { key: 'scope_clarity' as const, label: t('risk.scope_clarity') },
    { key: 'tech_familiarity' as const, label: t('risk.tech_familiarity') },
    { key: 'deadline_pressure' as const, label: t('risk.deadline_pressure') },
    { key: 'client_relationship' as const, label: t('risk.client_relationship') },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>{t('estimate.features')}</Text>
        {features.map((feature, index) => (
          <View key={index} style={styles.row}>
            <TextInput
              style={styles.input}
              value={feature.name}
              onChangeText={(v) => updateFeature(index, 'name', v)}
              placeholder={t('estimate.feature_name')}
              placeholderTextColor={theme.textSecondary}
            />
            <View style={styles.hoursWrapper}>
              <TextInput
                style={styles.hoursInput}
                value={feature.hours}
                onChangeText={(v) => updateFeature(index, 'hours', v)}
                placeholder="8"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
              />
              <Text style={styles.hoursSuffix}>h</Text>
            </View>
            <View style={styles.picker}>
              <Text
                style={styles.pickerText}
                onPress={() => {
                  const idx = complexityOptions.indexOf(feature.complexity);
                  updateFeature(index, 'complexity', complexityOptions[(idx + 1) % 3]);
                }}
              >
                {t(`estimate.${feature.complexity}`)}
              </Text>
            </View>
            {features.length > 1 && (
              <Pressable onPress={() => removeFeature(index)}>
                <X color={theme.error} size={20} />
              </Pressable>
            )}
          </View>
        ))}
        <Pressable style={styles.addButton} onPress={addFeature}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one }}>
            <PlusCircle color={styles.addButtonText.color} size={18} />
            <Text style={styles.addButtonText}>{t('estimate.add_feature')}</Text>
          </View>
        </Pressable>

        <Text style={styles.sectionTitle}>{t('risk.title')}</Text>
        {riskFactors.map(({ key, label }) => (
          <View key={key} style={styles.riskRow}>
            <Text style={styles.riskLabel}>{label}</Text>
            <View style={styles.riskSlider}>
              {[1, 2, 3, 4, 5].map((val) => {
                const active = risk[key] === val;
                return (
                  <Pressable
                    key={val}
                    style={[
                      styles.riskDot,
                      { backgroundColor: RISK_COLORS[val - 1] },
                      active && styles.riskDotActive,
                      !active && { opacity: 0.5 },
                    ]}
                    onPress={() => setRisk({ ...risk, [key]: val })}
                  >
                    <Text style={styles.riskDotText}>{val}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.riskLegend}>{t(RISK_LABELS_KEYS[risk[key] - 1])}</Text>
          </View>
        ))}

        <Pressable style={styles.calcButton} onPress={handleCalculate}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <Calculator color={theme.primaryText} size={20} />
            <Text style={styles.calcButtonText}>
              {result ? t('estimate.recalculate') : t('estimate.calculate')}
            </Text>
          </View>
        </Pressable>

        {result && (
          <View style={styles.resultCard}>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.total_hours')}</Text>
              <Text style={styles.resultValue}>{result.total_hours.toFixed(1)}h</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.buffer_hours')}</Text>
              <Text style={styles.resultValue}>{result.buffer_hours.toFixed(1)}h</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.total_with_buffer')}</Text>
              <Text style={styles.resultValue}>{result.total_hours_with_buffer.toFixed(1)}h</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.hourly_rate')}</Text>
              <Text style={styles.resultValue}>{sym}{result.hourly_rate.toFixed(2)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.base_value')}</Text>
              <Text style={styles.resultValue}>{sym}{result.base_value.toFixed(2)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.contingency')}</Text>
              <Text style={styles.resultValue}>{sym}{result.contingency_value.toFixed(2)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.recommended_value')}</Text>
              <Text style={[styles.resultValue, { fontSize: 18, color: theme.success }]}>
                {sym}{result.recommended_value.toFixed(2)}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.effective_rate')}</Text>
              <Text style={styles.resultValue}>{sym}{result.effective_hourly_rate.toFixed(2)}/h</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.risk_level')}</Text>
              <Text style={styles.resultValue}>{t(`risk.${result.risk_level}`)}</Text>
            </View>

            <Pressable style={styles.saveButton} onPress={handleSave}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                <FloppyDisk color="#FFFFFF" size={20} />
                <Text style={styles.saveButtonText}>{t('estimate.save_estimate')}</Text>
              </View>
            </Pressable>

            <View style={{ flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.three }}>
              <Pressable style={[styles.exportButton, { flex: 1 }]} onPress={handleExportCSV}>
                <FileCsv color={theme.textSecondary} size={18} />
                <Text style={styles.exportButtonText}>CSV</Text>
              </Pressable>
              <Pressable style={[styles.exportButton, { flex: 1 }]} onPress={handleExportPDF}>
                <ShareNetwork color={theme.textSecondary} size={18} />
                <Text style={styles.exportButtonText}>PDF</Text>
              </Pressable>
              <Pressable style={[styles.exportButton, { flex: 1 }]} onPress={handleCopyResult}>
                <Copy color={theme.textSecondary} size={18} />
                <Text style={styles.exportButtonText}>{t('common.copy')}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}