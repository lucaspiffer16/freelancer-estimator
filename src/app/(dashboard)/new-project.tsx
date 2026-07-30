import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FloppyDisk } from 'phosphor-react-native';

import { useStyles, useTheme } from '@/theme';
import { useCreateProject } from '@/db/projects';
import { useIncrementCategoryUsage, useSearchCategories } from '@/db/categories';

export default function NewProjectScreen() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [clientName, setClientName] = useState('');
  const [category, setCategory] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const createProject = useCreateProject();
  const incrementCategory = useIncrementCategoryUsage();
  const { data: suggestions } = useSearchCategories(category);

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: 16, flex: 1 },
    title: { fontSize: 28, fontWeight: '700', color: t.text, marginBottom: 24 },
    label: { fontSize: 14, fontWeight: '600', color: t.text, marginBottom: 6, marginTop: 16 },
    input: {
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
      color: t.text,
    },
    suggestionRow: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    suggestionText: { fontSize: 14, color: t.text },
    saveButton: {
      backgroundColor: t.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 32,
    },
    saveButtonDisabled: { opacity: 0.5 },
    saveButtonText: { color: t.primaryText, fontSize: 16, fontWeight: '600' },
  }));

  const handleSave = async () => {
    if (!name.trim()) return;
    const projectId = await createProject.mutateAsync({
      name: name.trim(),
      client_name: clientName.trim(),
    });
    if (category.trim()) {
      await incrementCategory.mutateAsync(category.trim());
    }
    router.replace(`/estimate/${projectId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('project.create_title')}</Text>
        <Text style={styles.label}>{t('project.name')}</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="My Project" />
        <Text style={styles.label}>{t('project.client_name')}</Text>
        <TextInput style={styles.input} value={clientName} onChangeText={setClientName} placeholder="Client" />
        <Text style={styles.label}>{t('project.category')}</Text>
        <TextInput
          style={styles.input}
          value={category}
          onChangeText={(v) => { setCategory(v); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="web, mobile, design..."
        />
        {showSuggestions && suggestions && suggestions.length > 0 && (
          <View style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, marginTop: 4 }}>
            {suggestions.map((s) => (
              <Pressable
                key={s.id}
                style={styles.suggestionRow}
                onPress={() => { setCategory(s.name); setShowSuggestions(false); }}
              >
                <Text style={styles.suggestionText}>{s.name}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <Pressable
          style={[styles.saveButton, (!name.trim() || createProject.isPending) && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!name.trim() || createProject.isPending}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <FloppyDisk color="#FFFFFF" size={20} />
            <Text style={styles.saveButtonText}>{t('common.save')}</Text>
          </View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
