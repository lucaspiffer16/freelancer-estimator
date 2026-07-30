import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useNavigation } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FloppyDisk } from 'phosphor-react-native';

import { Spacing } from '@/constants/theme';
import { useStyles, useTheme } from '@/theme';
import { useCreateProject } from '@/db/projects';
import { useIncrementCategoryUsage, useSearchCategories } from '@/db/categories';
import type { Currency } from '@/types';

const CURRENCIES: { value: Currency; label: string; symbol: string }[] = [
  { value: 'USD', label: 'USD ($)', symbol: '$' },
  { value: 'EUR', label: 'EUR (€)', symbol: '€' },
  { value: 'GBP', label: 'GBP (£)', symbol: '£' },
  { value: 'BRL', label: 'BRL (R$)', symbol: 'R$' },
];

export default function NewProjectScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ title: t('project.create_title') });
  }, [t, navigation]);

  const [name, setName] = useState('');
  const [clientName, setClientName] = useState('');
  const [category, setCategory] = useState('');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const createProject = useCreateProject();
  const incrementCategory = useIncrementCategoryUsage();
  const { data: suggestions } = useSearchCategories(category);

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: Spacing.three, flex: 1 },
    label: { fontSize: 14, fontWeight: '600', color: t.text, marginBottom: Spacing.one, marginTop: Spacing.three },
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
    currencyRow: {
      flexDirection: 'row',
      gap: Spacing.two,
      marginTop: Spacing.one,
    },
    currencyOption: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      backgroundColor: t.surface,
    },
    currencyOptionActive: {
      backgroundColor: t.primary,
      borderColor: t.primary,
    },
    currencyText: { fontSize: 13, color: t.text, fontWeight: '500' },
    currencyTextActive: { color: t.primaryText },
    saveButton: {
      backgroundColor: t.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: Spacing.five,
    },
    saveButtonDisabled: { opacity: 0.5 },
    saveButtonText: { color: t.primaryText, fontSize: 16, fontWeight: '600' },
  }));

  const handleSave = async () => {
    if (!name.trim()) return;
    const projectId = await createProject.mutateAsync({
      name: name.trim(),
      client_name: clientName.trim(),
      currency,
    });
    if (category.trim()) {
      await incrementCategory.mutateAsync(category.trim());
    }
    router.replace(`/estimate/${projectId}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <View style={styles.content}>
        <Text style={styles.label}>{t('project.name')}</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="My Project" placeholderTextColor={theme.textSecondary} />
        <Text style={styles.label}>{t('project.client_name')}</Text>
        <TextInput style={styles.input} value={clientName} onChangeText={setClientName} placeholder="Client" placeholderTextColor={theme.textSecondary} />
        <Text style={styles.label}>{t('project.category')}</Text>
        <TextInput
          style={styles.input}
          value={category}
          onChangeText={(v) => { setCategory(v); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)}
          placeholder="web, mobile, design..."
          placeholderTextColor={theme.textSecondary}
        />
        {showSuggestions && suggestions && suggestions.length > 0 && (
          <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, marginTop: Spacing.one }}>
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

        <Text style={styles.label}>{t('project.currency')}</Text>
        <View style={styles.currencyRow}>
          {CURRENCIES.map((c) => {
            const active = currency === c.value;
            return (
              <Pressable
                key={c.value}
                style={[styles.currencyOption, active && styles.currencyOptionActive]}
                onPress={() => setCurrency(c.value)}
              >
                <Text style={[styles.currencyText, active && styles.currencyTextActive]}>
                  {c.symbol}
                </Text>
                <Text style={[styles.currencyText, active && styles.currencyTextActive]}>
                  {c.value}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={[styles.saveButton, (!name.trim() || createProject.isPending) && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!name.trim() || createProject.isPending}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <FloppyDisk color={theme.primaryText} size={20} />
            <Text style={styles.saveButtonText}>{t('common.save')}</Text>
          </View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}