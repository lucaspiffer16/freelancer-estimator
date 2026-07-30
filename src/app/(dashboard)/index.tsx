import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Plus, Folder, CurrencyDollar, FolderOpen } from 'phosphor-react-native';

import { useTheme, useStyles } from '@/theme';
import { useDashboardStats } from '@/db/dashboard';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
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
    fab: {
      position: 'absolute',
      right: 16,
      bottom: 16,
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
              <FolderOpen color={theme.textSecondary} size={20} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.projectName}>{project.name}</Text>
              </View>
              <Text style={styles.projectValue}>${Math.round(project.recommended_value)}</Text>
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
