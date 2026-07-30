import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { FloppyDisk } from 'phosphor-react-native';

import { Spacing } from '@/constants/theme';
import { useStyles, useTheme } from '@/theme';
import { useSettings, useUpdateSetting } from '@/db/settings';

const RATE_KEYS = [
  { key: 'hourly_rate', labelKey: 'settings.rate_label' },
] as const;

const COMPLEXITY_KEYS = [
  { key: 'complexity_low_mult', labelKey: 'settings.low_mult' },
  { key: 'complexity_medium_mult', labelKey: 'settings.medium_mult' },
  { key: 'complexity_high_mult', labelKey: 'settings.high_mult' },
] as const;

const RISK_BUFFER_KEYS = [
  { key: 'buffer_low', labelKey: 'settings.buffer_low', placeholder: '5' },
  { key: 'buffer_medium', labelKey: 'settings.buffer_medium', placeholder: '15' },
  { key: 'buffer_high', labelKey: 'settings.buffer_high', placeholder: '25' },
  { key: 'buffer_critical', labelKey: 'settings.buffer_critical', placeholder: '40' },
] as const;

export default function HourlyRatesScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: settings } = useSettings();
  const updateSetting = useUpdateSetting();
  const [dirtyValues, setDirtyValues] = useState<Record<string, string>>({});

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: Spacing.three, paddingBottom: Spacing.six },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text, marginBottom: Spacing.three },
    label: { fontSize: 14, fontWeight: '500', color: t.text, marginBottom: Spacing.one, marginTop: Spacing.three },
    input: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: t.text,
    },
    saveButton: {
      backgroundColor: t.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: Spacing.five,
    },
    saveButtonText: { color: t.primaryText, fontSize: 16, fontWeight: '600' },
  }));

  const getValue = (key: string) => dirtyValues[key] ?? settings?.[key] ?? '';

  const handleChange = (key: string, value: string) => {
    setDirtyValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveAll = async () => {
    for (const [key, value] of Object.entries(dirtyValues)) {
      await updateSetting.mutateAsync({ key, value });
    }
    setDirtyValues({});
  };

  const hasChanges = Object.keys(dirtyValues).length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>{t('settings.rate_section')}</Text>
        {RATE_KEYS.map(({ key, labelKey }) => (
          <View key={key}>
            <Text style={styles.label}>{t(labelKey)}</Text>
            <TextInput
              style={styles.input}
              value={getValue(key)}
              onChangeText={(v) => handleChange(key, v)}
              keyboardType="decimal-pad"
              placeholder="100"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>{t('settings.complexity')}</Text>
        {COMPLEXITY_KEYS.map(({ key, labelKey }) => (
          <View key={key}>
            <Text style={styles.label}>{t(labelKey)}</Text>
            <TextInput
              style={styles.input}
              value={getValue(key)}
              onChangeText={(v) => handleChange(key, v)}
              keyboardType="decimal-pad"
              placeholder="0.0"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: Spacing.four }]}>{t('settings.risk_buffer')}</Text>
        {RISK_BUFFER_KEYS.map(({ key, labelKey, placeholder }) => (
          <View key={key}>
            <Text style={styles.label}>{t(labelKey)}</Text>
            <TextInput
              style={styles.input}
              value={getValue(key)}
              onChangeText={(v) => handleChange(key, v)}
              keyboardType="decimal-pad"
              placeholder={placeholder}
              placeholderTextColor={theme.textSecondary}
            />
          </View>
        ))}

        <Pressable
          style={[styles.saveButton, !hasChanges && { opacity: 0.5 }]}
          onPress={handleSaveAll}
          disabled={!hasChanges}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <FloppyDisk color={theme.primaryText} size={20} />
            <Text style={styles.saveButtonText}>{t('common.save')}</Text>
          </View>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}