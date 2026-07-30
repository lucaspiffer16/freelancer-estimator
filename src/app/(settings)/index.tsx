import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Sun, Translate } from 'phosphor-react-native';

import { useTheme, useStyles } from '@/theme';
import { useSettings, useUpdateSetting } from '@/db/settings';
import { setLanguage } from '@/i18n';

const SETTING_KEYS = [
  { key: 'hourly_rate', labelKey: 'settings.hourly_rate', suffix: '$' },
  { key: 'complexity_low_mult', labelKey: 'settings.low_mult', suffix: '×' },
  { key: 'complexity_medium_mult', labelKey: 'settings.medium_mult', suffix: '×' },
  { key: 'complexity_high_mult', labelKey: 'settings.high_mult', suffix: '×' },
] as const;

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { isDark, setMode, mode, theme } = useTheme();
  const { data: settings, isLoading } = useSettings();
  const updateSetting = useUpdateSetting();
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: 16, paddingBottom: 40 },
    title: { fontSize: 28, fontWeight: '700', color: t.text, marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, marginBottom: 12 },
    label: { fontSize: 14, fontWeight: '500', color: t.text, marginBottom: 6, marginTop: 12 },
    input: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: t.text,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    toggleLabel: { fontSize: 16, color: t.text },
    toggleButton: {
      backgroundColor: t.surface,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: t.border,
    },
    toggleButtonActive: { backgroundColor: t.primary, borderColor: t.primary },
    toggleText: { fontSize: 14, color: t.text },
    toggleTextActive: { color: t.primaryText },
  }));

  useEffect(() => {
    if (settings) {
      setLocalValues((prev) => {
        const next: Record<string, string> = {};
        for (const key of Object.keys(settings)) {
          next[key] = prev[key] ?? settings[key];
        }
        return next;
      });
    }
  }, [settings]);

  const handleSave = async (key: string, value: string) => {
    await updateSetting.mutateAsync({ key, value });
  };

  const themeOptions = [
    { value: 'system' as const, label: t('settings.system') },
    { value: 'light' as const, label: t('settings.light') },
    { value: 'dark' as const, label: t('settings.dark') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('settings.title')}</Text>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('settings.hourly_rate')}</Text>
        </View>
        {SETTING_KEYS.map(({ key, labelKey, suffix }) => (
          <View key={key}>
            <Text style={styles.label}>{t(labelKey)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {suffix === '$' && <Text style={{ fontSize: 16, color: theme.textSecondary }}>$</Text>}
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={localValues[key] ?? ''}
                onChangeText={(v) => setLocalValues((prev) => ({ ...prev, [key]: v }))}
                onBlur={() => localValues[key] && handleSave(key, localValues[key])}
                keyboardType="decimal-pad"
                placeholderTextColor={theme.textSecondary}
              />
              {suffix === '×' && <Text style={{ fontSize: 16, color: theme.textSecondary }}>×</Text>}
            </View>
          </View>
        ))}

        <View style={styles.sectionHeader}>
          <Sun color={theme.text} size={20} />
          <Text style={styles.sectionTitle}>{t('settings.theme')}</Text>
        </View>
        {themeOptions.map((opt) => (
          <Pressable
            key={opt.value}
            style={styles.toggleRow}
            onPress={() => setMode(opt.value)}
          >
            <Text style={styles.toggleLabel}>{opt.label}</Text>
            <View style={[styles.toggleButton, mode === opt.value && styles.toggleButtonActive]}>
              <Text style={[styles.toggleText, mode === opt.value && styles.toggleTextActive]}>
                {mode === opt.value ? '✓' : ''}
              </Text>
            </View>
          </Pressable>
        ))}

        <View style={styles.sectionHeader}>
          <Translate color={theme.text} size={20} />
          <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        </View>
        <Pressable
          style={styles.toggleRow}
          onPress={() => setLanguage(i18n.language === 'pt' ? 'en' : 'pt')}
        >
          <Text style={styles.toggleLabel}>{t('settings.language')}</Text>
          <Text style={{ fontSize: 16, color: theme.primary, fontWeight: '600' }}>
            {i18n.language === 'pt' ? t('settings.english') : t('settings.portuguese')}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
