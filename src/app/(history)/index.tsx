import { useState } from 'react';
import { View, Text, FlatList, Pressable, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useStyles } from '@/theme';
import { useProjects } from '@/db/projects';

export default function HistoryScreen() {
  const { t } = useTranslation();
  const { data: projects, isLoading } = useProjects();
  const [search, setSearch] = useState('');
  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: 16, flex: 1 },
    title: { fontSize: 28, fontWeight: '700', color: t.text, marginBottom: 24 },
    searchInput: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: t.text,
      marginBottom: 16,
    },
    projectRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    projectName: { fontSize: 16, color: t.text, fontWeight: '500' },
    projectClient: { fontSize: 12, color: t.textSecondary, marginTop: 2 },
    emptyText: { fontSize: 14, color: t.textSecondary, textAlign: 'center', marginTop: 40 },
  }));

  const filtered = (projects ?? []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.client_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('history.title')}</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder={t('common.search')}
        />
        {isLoading ? (
          <Text style={styles.emptyText}>{t('common.loading')}</Text>
        ) : filtered.length === 0 ? (
          <Text style={styles.emptyText}>{t('history.empty')}</Text>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <Pressable
                style={styles.projectRow}
                onPress={() => router.navigate(`/(history)/${item.id}`)}
              >
                <View>
                  <Text style={styles.projectName}>{item.name}</Text>
                  <Text style={styles.projectClient}>{item.client_name}</Text>
                </View>
              </Pressable>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
