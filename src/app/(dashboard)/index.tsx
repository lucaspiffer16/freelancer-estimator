import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useTheme, useStyles } from '@/theme';
import { useDashboardStats } from '@/db/dashboard';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const { data: stats, isLoading } = useDashboardStats();
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: 16 },
    title: { fontSize: 28, fontWeight: '700', color: t.text, marginBottom: 24 },
    statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    statCard: {
      flex: 1,
      backgroundColor: t.surface,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: t.border,
    },
    statValue: { fontSize: 32, fontWeight: '700', color: t.primary },
    statLabel: { fontSize: 12, color: t.textSecondary, marginTop: 4 },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text, marginBottom: 12 },
    projectRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    projectName: { fontSize: 16, color: t.text, fontWeight: '500' },
    projectValue: { fontSize: 16, color: t.primary, fontWeight: '600' },
    emptyText: { fontSize: 14, color: t.textSecondary, textAlign: 'center', marginTop: 40 },
    newButton: {
      backgroundColor: t.primary,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      alignItems: 'center',
      marginBottom: 24,
    },
    newButtonText: { color: t.primaryText, fontSize: 16, fontWeight: '600' },
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('dashboard.title')}</Text>
        <Pressable style={styles.newButton} onPress={() => router.navigate('/new-project')}>
          <Text style={styles.newButtonText}>{t('dashboard.new_project')}</Text>
        </Pressable>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats?.project_count ?? '-'}</Text>
            <Text style={styles.statLabel}>{t('dashboard.project_count')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {stats?.average_ticket ? `$${Math.round(stats.average_ticket)}` : '-'}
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
              <Text style={styles.projectName}>{project.name}</Text>
              <Text style={styles.projectValue}>${Math.round(project.recommended_value)}</Text>
            </Pressable>
          ))
        ) : (
          <Text style={styles.emptyText}>{t('dashboard.no_projects')}</Text>
        )}
      </View>
    </SafeAreaView>
  );
}
