import { useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Sun, Translate, CurrencyCircleDollar, CaretRight, Trash, User } from 'phosphor-react-native';

import { Spacing } from '@/constants/theme';
import { useTheme, useStyles } from '@/theme';
import { setLanguage } from '@/i18n';
import { resetDatabase } from '@/db';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { setMode, mode, theme } = useTheme();
  const db = useSQLiteContext();
  const queryClient = useQueryClient();
  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleReset = async () => {
    try {
      await resetDatabase(db);
      queryClient.clear();
      router.replace('/(dashboard)');
    } catch {
      Alert.alert(t('common.error'), t('common.error'));
    }
  };

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: Spacing.three, paddingBottom: Spacing.six },
    title: { fontSize: 28, fontWeight: '700', color: t.text, marginBottom: Spacing.four },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: Spacing.four, marginBottom: Spacing.three },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    rowLabel: { fontSize: 16, color: t.text },
    radioOuter: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioInner: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: t.primary,
    },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    linkLabel: { fontSize: 16, color: t.text, fontWeight: '500' },
  }));

  const themeOptions = [
    { value: 'system' as const, label: t('settings.system') },
    { value: 'light' as const, label: t('settings.light') },
    { value: 'dark' as const, label: t('settings.dark') },
  ];

  const languageOptions = [
    { value: 'en' as const, label: t('settings.english') },
    { value: 'pt' as const, label: t('settings.portuguese') },
    { value: 'es' as const, label: t('settings.spanish') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('settings.title')}</Text>

        <Pressable style={styles.linkRow} onPress={() => router.navigate('/(settings)/hourly-rates')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <CurrencyCircleDollar color={theme.text} size={20} />
            <Text style={styles.linkLabel}>{t('settings.pricing_title')}</Text>
          </View>
          <CaretRight color={theme.textSecondary} size={20} />
        </Pressable>

        <Pressable style={styles.linkRow} onPress={() => router.navigate('/(settings)/about')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <User color={theme.text} size={20} />
            <Text style={styles.linkLabel}>{t('settings.about_title')}</Text>
          </View>
          <CaretRight color={theme.textSecondary} size={20} />
        </Pressable>

        <View style={[styles.sectionHeader, { marginTop: Spacing.five }]}>
          <Sun color={theme.text} size={20} />
          <Text style={styles.sectionTitle}>{t('settings.theme')}</Text>
        </View>
        {themeOptions.map((opt) => {
          const selected = mode === opt.value;
          return (
            <Pressable
              key={opt.value}
              style={styles.row}
              onPress={() => setMode(opt.value)}
            >
              <Text style={styles.rowLabel}>{opt.label}</Text>
              <View style={[styles.radioOuter, selected && { borderColor: theme.primary }]}>
                {selected && <View style={styles.radioInner} />}
              </View>
            </Pressable>
          );
        })}

        <View style={styles.sectionHeader}>
          <Translate color={theme.text} size={20} />
          <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        </View>
        {languageOptions.map((opt) => {
          const selected = i18n.language === opt.value;
          return (
            <Pressable
              key={opt.value}
              style={styles.row}
              onPress={() => setLanguage(opt.value)}
            >
              <Text style={styles.rowLabel}>{opt.label}</Text>
              <View style={[styles.radioOuter, selected && { borderColor: theme.primary }]}>
                {selected && <View style={styles.radioInner} />}
              </View>
            </Pressable>
          );
        })}

        <View style={styles.sectionHeader}>
          <Trash color={theme.error} size={20} />
          <Text style={[styles.sectionTitle, { color: theme.error }]}>{t('settings.data_section')}</Text>
        </View>
        <Pressable style={styles.row} onPress={() => setShowResetDialog(true)}>
          <Text style={[styles.rowLabel, { color: theme.error }]}>{t('settings.reset_data')}</Text>
        </Pressable>
      </ScrollView>

      <ConfirmDialog
        visible={showResetDialog}
        title={t('settings.reset_confirm_title')}
        message={t('settings.reset_confirm_message')}
        confirmLabel={t('settings.reset_confirm_button')}
        onConfirm={handleReset}
        onCancel={() => setShowResetDialog(false)}
      />
    </SafeAreaView>
  );
}