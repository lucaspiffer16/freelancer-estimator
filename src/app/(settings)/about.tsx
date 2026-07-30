import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Globe, GithubLogo, LinkedinLogo } from 'phosphor-react-native';
import { openBrowserAsync } from 'expo-web-browser';

import { Spacing } from '@/constants/theme';
import { useStyles, useTheme } from '@/theme';

const LINKS = [
  { href: 'https://lucaspiffer.netlify.app/', Icon: Globe, labelKey: 'settings.portfolio' },
  { href: 'https://github.com/lucaspiffer16/', Icon: GithubLogo, labelKey: 'settings.github' },
  { href: 'https://www.linkedin.com/in/lucaspiffer/', Icon: LinkedinLogo, labelKey: 'settings.linkedin' },
] as const;

export default function AboutScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const styles = useStyles((t) => ({
    container: { flex: 1, backgroundColor: t.background },
    content: { padding: Spacing.three, paddingBottom: Spacing.six },
    section: { marginBottom: Spacing.five },
    logo: { width: 96, height: 96, marginTop: Spacing.three },
    appName: { fontSize: 22, fontWeight: '700', color: t.text, marginTop: Spacing.three },
    description: { fontSize: 15, color: t.textSecondary, lineHeight: 22, marginTop: Spacing.two },
    purpose: { fontSize: 15, color: t.textSecondary, lineHeight: 22, marginTop: Spacing.two },
    divider: { height: 1, backgroundColor: t.border, marginVertical: Spacing.four },
    madeBy: { fontSize: 15, color: t.textSecondary, marginBottom: Spacing.three },
    name: { fontSize: 20, fontWeight: '600', color: t.text, marginBottom: Spacing.four },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    linkText: { fontSize: 16, color: t.primary, flex: 1 },
    linkIcon: { width: 24, height: 22, alignItems: 'center' as const, justifyContent: 'center' as const },
  }));

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.section, { alignItems: 'center' }]}>
          <Image source={require('@/assets/images/logo-256.webp')} style={styles.logo} />
          <Text style={styles.appName}>{t('app.name')}</Text>
          <Text style={styles.description}>{t('settings.app_description')}</Text>
          <Text style={styles.purpose}>{t('settings.app_purpose')}</Text>
        </View>

        <View style={styles.divider} />

        <View>
          <Text style={styles.madeBy}>{t('settings.made_by')}</Text>
          <Text style={styles.name}>Lucas Piffer</Text>

          {LINKS.map(({ href, Icon, labelKey }) => (
            <Pressable key={href} style={styles.linkRow} onPress={() => openBrowserAsync(href)}>
              <View style={styles.linkIcon}>
                <Icon size={20} color={theme.primary} />
              </View>
              <Text style={styles.linkText}>{t(labelKey)}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
