import { AppPressable as Pressable } from '@/components/ui/AppPressable';
import { AppText as Text } from '@/components/ui/AppText';
import { Link, usePathname, type Href } from 'expo-router';
import {
  Activity, Building2, ChevronRight, ClipboardPlus, House, Map, Mountain,
  Radio, ShieldAlert, UserRound, Users,
} from 'lucide-react-native';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Palette, Typography } from '@/theme/tokens';

export function useDesktopNavigation() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= 1024;
}

export function AppMark({ size = 38 }: { size?: number }) {
  return (
    <View style={[styles.mark, { width: size, height: size }]}>
      <Mountain size={size * 0.6} strokeWidth={1.8} color={Palette.white} />
    </View>
  );
}

const navigation = [
  { title: 'Overview', href: '/', icon: House },
  { title: 'Hazard map', href: '/map', icon: Map },
  { title: 'Report a hazard', href: '/report', icon: ClipboardPlus },
  { title: 'Community', href: '/community', icon: Users },
] as const;

const resources = [
  { title: 'Safety guides', href: '/explore', icon: Activity },
  { title: 'Offline relay', href: '/relay', icon: Radio },
  { title: 'Control room', href: '/control-room', icon: Building2 },
  { title: 'My account', href: '/account', icon: UserRound },
] as const;

function NavigationItem({ item }: { item: (typeof navigation | typeof resources)[number] }) {
  const pathname = usePathname();
  const active = pathname === item.href || (item.href === '/account' && (
    pathname.startsWith('/resident/') || ['/login', '/signup', '/queue'].includes(pathname)
  )) || (item.href === '/' && pathname.startsWith('/hazard/'));
  const Icon = item.icon;

  return (
    <Link href={item.href as Href} asChild>
      <Pressable
        accessibilityRole="link"
        aria-current={active ? 'page' : undefined}
        style={StyleSheet.flatten([styles.item, active && styles.itemActive])}
      >
        <Icon color={active ? Palette.white : '#A2BAD4'} size={19} strokeWidth={1.75} />
        <Text style={[styles.itemText, active && styles.activeText]}>{item.title}</Text>
        {active && <View style={styles.activeIndicator} />}
      </Pressable>
    </Link>
  );
}

export function DesktopNavigation() {
  return (
    <View style={styles.sidebar} role="navigation" aria-label="Main navigation">
      <Link href="/" asChild>
        <Pressable style={styles.brand} accessibilityRole="link" accessibilityLabel="PahaadSaathi home">
          <AppMark />
          <View>
            <Text style={styles.brandName}>PahaadSaathi</Text>
            <Text style={styles.brandSub}>DISASTER RESPONSE</Text>
          </View>
        </Pressable>
      </Link>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>WORKSPACE</Text>
        {navigation.map((item) => <NavigationItem key={item.href} item={item} />)}
      </View>
      <View style={styles.group}>
        <Text style={styles.groupTitle}>SUPPORT</Text>
        {resources.map((item) => <NavigationItem key={item.href} item={item} />)}
      </View>

      <View style={styles.bottom}>
        <Link href="/emergency" asChild>
          <Pressable accessibilityRole="link" style={styles.emergency}>
            <ShieldAlert color={Palette.white} size={19} strokeWidth={1.8} />
            <Text style={styles.emergencyText}>Emergency SOS</Text>
            <ChevronRight color={Palette.white} size={16} />
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: { flexShrink: 0, backgroundColor: Palette.navyInk, width: 226, paddingHorizontal: 14, paddingVertical: 24, gap: 22, overflow: 'scroll' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 11, marginHorizontal: 7, marginBottom: 13 },
  mark: { alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: Palette.clay, borderWidth: 1, borderColor: Palette.clayPressed },
  brandName: { color: Palette.white, fontSize: 19, fontWeight: '800', letterSpacing: -0.55, fontFamily: Typography.fontFamily.display },
  brandSub: { color: '#A2BAD4', fontSize: 9, fontWeight: '700', letterSpacing: 1.35, marginTop: 4 },
  group: { gap: 4 },
  groupTitle: { color: '#97ADC6', fontSize: 10, fontWeight: '700', letterSpacing: 1.35, marginBottom: 7, marginLeft: 12 },
  item: { minHeight: 45, borderRadius: 7, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  itemActive: { backgroundColor: '#203754' },
  itemText: { color: '#C3D2E3', fontSize: 13, fontWeight: '600', flex: 1 },
  activeText: { color: Palette.white, fontWeight: '700' },
  activeIndicator: { backgroundColor: '#FFC287', width: 5, height: 14, borderRadius: 2 },
  bottom: { marginTop: 'auto', gap: 14, paddingTop: 18 },
  emergency: { backgroundColor: Palette.rescueRed, borderRadius: 7, minHeight: 45, alignItems: 'center', paddingHorizontal: 11, flexDirection: 'row', gap: 9 },
  emergencyText: { color: Palette.white, fontSize: 13, fontWeight: '700', flex: 1 },
});
