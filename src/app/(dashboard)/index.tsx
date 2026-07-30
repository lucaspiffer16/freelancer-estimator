import { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Plus, Folder, CurrencyDollar, FolderOpen } from 'phosphor-react-native';

import { Spacing } from '@/constants/theme';
import { useTheme, useStyles } from '@/theme';
import { useDashboardStats } from '@/db/dashboard';
import { CURRENCY_SYMBOLS } from '@/types';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: stats, isLoading, refetch } = useDashboardStats();

  useFocusEffect(useCallback(() => {
    refetch();
  }, [refetch]));
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: Spacing.three },
    title: { fontSize: 28, fontWeight: '700', color: t.text, marginBottom: Spacing.four },
    statsRow: { flexDirection: 'row', gap: Spacing.three, marginBottom: Spacing.four },
    statCard: {
      flex: 1,
      backgroundColor: t.surface,
      borderRadius: 12,
      padding: Spacing.three,
      borderWidth: 1,
      borderColor: t.border,
    },
    statValue: { fontSize: 32, fontWeight: '700', color: t.primary },
    statLabel: { fontSize: 12, color: t.textSecondary, marginTop: Spacing.one },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text, marginBottom: Spacing.three },
    projectRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: Spacing.three,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    projectName: { fontSize: 16, color: t.text, fontWeight: '500' },
    projectValue: { fontSize: 16, color: t.primary, fontWeight: '600' },
    emptyText: { fontSize: 14, color: t.textSecondary, textAlign: 'center', marginTop: Spacing.six },
    fab: {
      position: 'absolute',
      right: Spacing.three,
      bottom: Spacing.three,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: t.primary,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
    },
  }));

  const formatValue = (value: number, currency?: string) => {
    const sym = CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS] ?? '$';
    return `${sym}${Math.round(value)}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.content, { flex: 1 }]}>
        <Text style={styles.title}>{t('dashboard.title')}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Folder color={theme.primary} size={24} />
            <Text style={styles.statValue}>{stats?.project_count ?? '-'}</Text>
            <Text style={styles.statLabel}>{t('dashboard.project_count')}</Text>
          </View>
          <View style={styles.statCard}>
            <CurrencyDollar color={theme.primary} size={24} />
            <Text style={styles.statValue}>
              {stats?.average_ticket ? formatValue(stats.average_ticket) : '-'}
            </Text>
            <Text style={styles.statLabel}>{t('dashboard.average_ticket')}</Text>
          </View>
        </View>
        <Text style={styles.sectionTitle}>{t('dashboard.recent_projects')}</Text>
        {isLoading ? (
          <Text style={styles.emptyText}>{t('common.loading')}</Text>
        ) : stats?.recent_projects && stats.recent_projects.length > 0 ? (
          stats.recent_projects.map((project) => (
            <Pressable
              key={project.id}
              style={styles.projectRow}
              onPress={() => router.navigate(`/(history)/${project.id}`)}
            >
              <FolderOpen color={theme.textSecondary} size={20} />
              <View style={{ flex: 1, marginLeft: Spacing.three }}>
                <Text style={styles.projectName}>{project.name}</Text>
              </View>
              <Text style={styles.projectValue}>{formatValue(project.recommended_value, project.currency)}</Text>
            </Pressable>
          ))
        ) : (
          <Text style={styles.emptyText}>{t('dashboard.no_projects')}</Text>
        )}
      </View>
      <Pressable style={styles.fab} onPress={() => router.navigate('/new-project')}>
        <Plus color="#FFFFFF" size={28} />
      </Pressable>
    </SafeAreaView>
  );
}