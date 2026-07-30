import { useState, useCallback, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Calculator, PlusCircle, FloppyDisk, X } from 'phosphor-react-native';

import { useStyles, useTheme } from '@/theme';
import { useProject } from '@/db/projects';
import { useSettings } from '@/db/settings';
import { useCreateEstimateVersion, useSaveFeatures } from '@/db/estimates';
import { calculateEstimate, assessRisk } from '@/engine';
import type { Complexity } from '@/types';

interface FeatureInput {
  name: string;
  hours: string;
  complexity: Complexity;
}

export default function EstimateScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: project } = useProject(Number(projectId));
  const { data: settings } = useSettings();
  const createVersion = useCreateEstimateVersion();
  const saveFeatures = useSaveFeatures();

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

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: 16, paddingBottom: 40 },
    title: { fontSize: 24, fontWeight: '700', color: t.text, marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text, marginTop: 24, marginBottom: 12 },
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
    row: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 8 },
    smallInput: { width: 70, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, borderRadius: 8, padding: 10, fontSize: 14, color: t.text },
    picker: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 8,
      padding: 10,
      minWidth: 80,
    },
    pickerText: { fontSize: 14, color: t.text },
    addButton: { paddingVertical: 8, marginTop: 4 },
    addButtonText: { color: t.primary, fontSize: 14, fontWeight: '600' },
    calcButton: {
      backgroundColor: t.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 24,
    },
    calcButtonText: { color: t.primaryText, fontSize: 16, fontWeight: '600' },
    resultCard: {
      backgroundColor: t.surface,
      borderRadius: 12,
      padding: 16,
      marginTop: 16,
      borderWidth: 1,
      borderColor: t.border,
    },
    resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
    resultLabel: { fontSize: 14, color: t.textSecondary },
    resultValue: { fontSize: 14, color: t.text, fontWeight: '600' },
    riskSlider: { flexDirection: 'row', gap: 4, marginVertical: 8 },
    riskButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: t.border,
    },
    riskButtonActive: { backgroundColor: t.primary, borderColor: t.primary },
    riskButtonText: { fontSize: 14, color: t.text },
    riskButtonTextActive: { color: t.primaryText },
    riskLabel: { fontSize: 14, color: t.text, marginTop: 12, marginBottom: 4 },
    saveButton: {
      backgroundColor: t.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 16,
    },
    saveButtonText: { color: t.primaryText, fontSize: 16, fontWeight: '600' },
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

    const calcResult = calculateEstimate({
      features: parsedFeatures,
      hourly_rate: Number(settings.hourly_rate) || 0,
      complexity_low_mult: Number(settings.complexity_low_mult) || 0.8,
      complexity_medium_mult: Number(settings.complexity_medium_mult) || 1.0,
      complexity_high_mult: Number(settings.complexity_high_mult) || 1.3,
      buffer_percent: Number(settings.buffer_percent) || 20,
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
      features: validFeatures.map((f) => ({ name: f.name.trim(), hours: Number(f.hours), complexity: f.complexity })),
    });

    router.back();
  };

  const riskFactors = [
    { key: 'scope_clarity', label: t('risk.scope_clarity') },
    { key: 'tech_familiarity', label: t('risk.tech_familiarity') },
    { key: 'deadline_pressure', label: t('risk.deadline_pressure') },
    { key: 'client_relationship', label: t('risk.client_relationship') },
  ] as const;

  return (
    <SafeAreaView style={styles.container}>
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
            <TextInput
              style={styles.smallInput}
              value={feature.hours}
              onChangeText={(v) => updateFeature(index, 'hours', v)}
              placeholder="0"
              placeholderTextColor={theme.textSecondary}
              keyboardType="numeric"
            />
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <PlusCircle color={styles.addButtonText.color} size={18} />
            <Text style={styles.addButtonText}>{t('estimate.add_feature')}</Text>
          </View>
        </Pressable>

        <Text style={styles.sectionTitle}>{t('risk.title')}</Text>
        {riskFactors.map(({ key, label }) => (
          <View key={key}>
            <Text style={styles.riskLabel}>{label}</Text>
            <View style={styles.riskSlider}>
              {[1, 2, 3, 4, 5].map((val) => (
                <Pressable
                  key={val}
                  style={[styles.riskButton, risk[key as keyof typeof risk] === val && styles.riskButtonActive]}
                  onPress={() => setRisk({ ...risk, [key]: val })}
                >
                  <Text style={[styles.riskButtonText, risk[key as keyof typeof risk] === val && styles.riskButtonTextActive]}>
                    {val}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <Pressable style={styles.calcButton} onPress={handleCalculate}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Calculator color="#FFFFFF" size={20} />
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
              <Text style={styles.resultValue}>${result.hourly_rate.toFixed(2)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.base_value')}</Text>
              <Text style={styles.resultValue}>${result.base_value.toFixed(2)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.contingency')}</Text>
              <Text style={styles.resultValue}>${result.contingency_value.toFixed(2)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.recommended_value')}</Text>
              <Text style={[styles.resultValue, { fontSize: 18, color: theme.success }]}>
                ${result.recommended_value.toFixed(2)}
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.effective_rate')}</Text>
              <Text style={styles.resultValue}>${result.effective_hourly_rate.toFixed(2)}/h</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t('estimate.risk_level')}</Text>
              <Text style={styles.resultValue}>{result.risk_level}</Text>
            </View>

            <Pressable style={styles.saveButton} onPress={handleSave}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <FloppyDisk color="#FFFFFF" size={20} />
                <Text style={styles.saveButtonText}>{t('estimate.save_estimate')}</Text>
              </View>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
