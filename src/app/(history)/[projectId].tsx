import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { PencilSimpleLine, Copy, TrashSimple } from 'phosphor-react-native';

import { Spacing } from '@/constants/theme';
import { useStyles } from '@/theme';
import { useProject, useDeleteProject, useDuplicateProject } from '@/db/projects';
import { useEstimateVersions } from '@/db/estimates';
import { CURRENCY_SYMBOLS } from '@/types';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

export default function ProjectDetailScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { data: project, isLoading: projectLoading } = useProject(Number(projectId));
  const { data: versions } = useEstimateVersions(Number(projectId));
  const deleteProject = useDeleteProject();
  const duplicateProject = useDuplicateProject();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    if (project?.name) {
      navigation.setOptions({ title: project.name });
    }
  }, [project?.name, navigation]);

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: Spacing.three },
    title: { fontSize: 28, fontWeight: '700', color: t.text, marginBottom: Spacing.one },
    subtitle: { fontSize: 14, color: t.textSecondary, marginBottom: Spacing.four },
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text, marginTop: Spacing.four, marginBottom: Spacing.three },
    versionRow: {
      backgroundColor: t.surface,
      borderRadius: 10,
      padding: 14,
      marginBottom: Spacing.two,
      borderWidth: 1,
      borderColor: t.border,
    },
    versionValue: { fontSize: 18, fontWeight: '700', color: t.primary },
    versionMeta: { fontSize: 12, color: t.textSecondary, marginTop: Spacing.one },
    emptyText: { fontSize: 14, color: t.textSecondary, textAlign: 'center', marginTop: Spacing.five },
    actionRow: { flexDirection: 'row', gap: Spacing.three, marginTop: Spacing.five },
    actionButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: Spacing.one,
    },
    editButton: { backgroundColor: '#3B82F6' },
    duplicateButton: { backgroundColor: '#8B5CF6' },
    deleteButton: { backgroundColor: '#EF4444' },
    actionText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  }));

  if (projectLoading || !project) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyText}>{t('common.loading')}</Text>
      </SafeAreaView>
    );
  }

  const latestVersion = versions && versions.length > 0 ? versions[0] : null;
  const sym = CURRENCY_SYMBOLS[project.currency] ?? '$';

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    setShowDeleteDialog(false);
    await deleteProject.mutateAsync(Number(projectId));
    router.back();
  };

  const handleDuplicate = async () => {
    await duplicateProject.mutateAsync(Number(projectId));
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{project.name}</Text>
        <Text style={styles.subtitle}>{project.client_name}</Text>

        <Text style={styles.sectionTitle}>{t('project.version', { number: '' }).trim()}</Text>
        {latestVersion ? (
          <View style={styles.versionRow}>
            <Text style={styles.versionValue}>{sym}{Math.round(latestVersion.recommended_value)}</Text>
            <Text style={styles.versionMeta}>
              {t('estimate.risk_level')}: {t(`risk.${latestVersion.risk_level}`)} · {latestVersion.total_hours.toFixed(1)}h
            </Text>
          </View>
        ) : (
          <Text style={styles.emptyText}>{t('project.no_estimates')}</Text>
        )}

        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionButton, styles.editButton]}
            onPress={() => router.navigate(`/estimate/${projectId}`)}
          >
            <PencilSimpleLine color="#FFFFFF" size={18} />
            <Text style={styles.actionText}>{t('common.edit')}</Text>
          </Pressable>
          <Pressable
            style={[styles.actionButton, styles.duplicateButton]}
            onPress={handleDuplicate}
          >
            <Copy color="#FFFFFF" size={18} />
            <Text style={styles.actionText}>{t('common.duplicate')}</Text>
          </Pressable>
          <Pressable
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <TrashSimple color="#FFFFFF" size={18} />
            <Text style={styles.actionText}>{t('common.delete')}</Text>
          </Pressable>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDeleteDialog}
        title={t('project.delete_title')}
        message={t('project.delete_confirm')}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </SafeAreaView>
  );
}