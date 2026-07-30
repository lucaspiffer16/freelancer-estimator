import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { User, Globe, GithubLogo, LinkedinLogo, type IconProps } from 'phosphor-react-native';

import { Spacing } from '@/constants/theme';
import { useStyles, useTheme } from '@/theme';
import { ExternalLink } from '@/components/external-link';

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
    sectionTitle: { fontSize: 18, fontWeight: '600', color: t.text, marginBottom: Spacing.three, marginTop: Spacing.four },
    name: { fontSize: 24, fontWeight: '700', color: t.text, textAlign: 'center' as const, marginTop: Spacing.two },
    subtitle: { fontSize: 14, color: t.textSecondary, textAlign: 'center' as const, marginTop: Spacing.half },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    linkText: { fontSize: 16, color: t.primary, textDecorationLine: 'underline' as const, flex: 1 },
    linkIcon: { width: 24, alignItems: 'center' as const },
  }));

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={{ alignItems: 'center', marginTop: Spacing.four }}>
          <User size={48} color={theme.primary} />
          <Text style={styles.name}>Lucas Piffer</Text>
          <Text style={styles.subtitle}>{t('settings.developer')}</Text>
        </View>

        <Text style={styles.sectionTitle}>{t('settings.about_title')}</Text>

        {LINKS.map(({ href, Icon, labelKey }) => (
          <ExternalLink key={href} href={href} style={styles.linkRow}>
            <View style={styles.linkIcon}>
              <Icon size={20} color={theme.primary} />
            </View>
            <Text style={styles.linkText}>{t(labelKey)}</Text>
          </ExternalLink>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
