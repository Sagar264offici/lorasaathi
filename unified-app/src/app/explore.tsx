import { AppPressable as Pressable } from '@/components/ui/AppPressable';
import { AppText as Text } from '@/components/ui/AppText';
import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { BookOpen, Check, ChevronDown, ChevronUp, ShieldAlert, WifiOff } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNavigation } from '@/components/BottomNavigation';
import { SmoothScrollView } from '@/components/SmoothScrollView';
import { Badge } from '@/components/ui/Badge';
import { HeaderButton, ScreenHeader } from '@/components/ui/ScreenHeader';
import { MOUNTAIN_SAFETY_GUIDES } from '@/data/safetyGuides';
import { useTheme } from '@/hooks/useTheme';

export default function SafetyGuides() {
  const { theme } = useTheme();
  const { lang } = useLocalSearchParams<{ lang?: string }>();
  const [language, setLanguage] = useState(lang === 'hi' ? 'hi' : 'en');
  const [expanded, setExpanded] = useState<string | null>(null);
  const hi = language === 'hi';
  const panel = { backgroundColor: theme.surface, borderColor: theme.border };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader title={hi ? 'सुरक्षा निर्देशिका' : 'Safety guides'} subtitle={hi ? 'पर्वतीय आपदा तैयारी' : 'Mountain disaster preparedness'}>
        <HeaderButton label={hi ? 'Switch to English' : 'हिन्दी में पढ़ें'} onPress={() => setLanguage(hi ? 'en' : 'hi')}>
          <Text style={[styles.language, { color: theme.primary }]}>{hi ? 'EN' : 'हिन्दी'}</Text>
        </HeaderButton>
      </ScreenHeader>
      <SmoothScrollView contentContainerStyle={styles.content}>
        <View style={[styles.intro, { backgroundColor: theme.primaryLight }]}>
          <WifiOff size={22} color={theme.primary} />
          <View style={styles.body}>
            <Text style={[styles.introTitle, { color: theme.textPrimary }]}>{hi ? 'ऑफ़लाइन उपलब्ध' : 'Available offline'}</Text>
            <Text style={[styles.detail, { color: theme.textSecondary }]}>{hi ? 'सुरक्षा निर्देश पढ़ने के लिए कोई विषय चुनें।' : 'Choose a hazard to read the safety guidance.'}</Text>
          </View>
        </View>
        {MOUNTAIN_SAFETY_GUIDES.map((guide) => {
          const open = expanded === guide.id;
          const title = hi ? guide.titleHi : guide.titleEn;
          const Chevron = open ? ChevronUp : ChevronDown;
          return (
            <View key={guide.id} style={[styles.panel, panel]}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
                onPress={() => setExpanded(open ? null : guide.id)} style={styles.row}>
                <View style={[styles.icon, { backgroundColor: theme.primaryLight }]}><BookOpen size={19} color={theme.primary} /></View>
                <View style={styles.body}>
                  <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
                </View>
                <Chevron size={18} color={theme.textSecondary} />
              </Pressable>
              {open && (
                <View style={[styles.guide, { borderColor: theme.border }]}>
                  <Badge label={guide.severity === 'critical' ? (hi ? 'गंभीर जोखिम' : 'Critical risk') : (hi ? 'उच्च जोखिम' : 'High risk')}
                    variant={guide.severity === 'critical' ? 'danger' : 'warning'} />
                  <Text style={[styles.groupTitle, { color: theme.textPrimary }]}>{hi ? 'क्या करें' : 'What to do'}</Text>
                  {(hi ? guide.dosHi : guide.dosEn).map((item) => (
                    <View key={item} style={styles.instruction}>
                      <Check size={16} color={theme.success} />
                      <Text style={[styles.detail, styles.body, { color: theme.textSecondary }]}>{item}</Text>
                    </View>
                  ))}
                  <Text style={[styles.groupTitle, { color: theme.textPrimary }]}>{hi ? 'क्या न करें' : 'What to avoid'}</Text>
                  {(hi ? guide.dontsHi : guide.dontsEn).map((item) => (
                    <View key={item} style={styles.instruction}>
                      <ShieldAlert size={16} color={theme.warning} />
                      <Text style={[styles.detail, styles.body, { color: theme.textSecondary }]}>{item}</Text>
                    </View>
                  ))}
                  <Text style={[styles.tip, { color: theme.textPrimary, backgroundColor: theme.backgroundSecondary }]}>
                    {hi ? guide.offlineTipHi : guide.offlineTipEn}
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </SmoothScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 820, alignSelf: 'center', padding: 16, paddingTop: 22, paddingBottom: 40, gap: 9 },
  language: { fontSize: 12, fontWeight: '700' },
  intro: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, padding: 16, gap: 11, marginBottom: 6 },
  introTitle: { fontSize: 16, fontWeight: '800', marginBottom: 3 },
  panel: { borderWidth: 1, borderRadius: 8 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 62, gap: 12, padding: 12 },
  icon: { width: 38, height: 38, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, minWidth: 0 },
  title: { fontSize: 15, lineHeight: 21, fontWeight: '700' },
  guide: { borderTopWidth: 1, gap: 9, padding: 16 },
  instruction: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  detail: { fontSize: 13, lineHeight: 19 },
  groupTitle: { fontSize: 14, fontWeight: '800', marginTop: 5 },
  tip: { fontSize: 13, lineHeight: 19, fontWeight: '600', padding: 12, borderRadius: 6, marginTop: 5 },
});
