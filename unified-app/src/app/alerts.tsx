import { ScreenHeader } from '@/components/ui/ScreenHeader';
import React, { useMemo, useState } from 'react';
import { AppText as Text } from '@/components/ui/AppText';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Cpu,
  Users,
  Clock,
  MapPin,
  ChevronRight,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react-native';
import { Spacing, Typography } from '@/theme/tokens';
import { useOperationalFeed, usePahaadSaathiSession } from '@/hooks/usePahaadSaathiData';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { AnimatedPressable } from '@/components/ui/AnimatedPressable';
import { BottomTabBar } from '@/components/navigation/BottomTabBar';
import { ThemeColors, useTheme } from '@/theme/ThemeContext';
import { formatCoords, formatRelativeTime } from '@/utils/formatting';
import { Incident } from '@/types/domain';

type SourceFilter = 'ALL' | 'HARDWARE' | 'COMMUNITY';
type SeverityFilter = 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export default function AlertsScreen() {
  const router = useRouter();
  const { profile } = usePahaadSaathiSession();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  const { incidents, loading, refresh } = useOperationalFeed(profile?.id);

  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('ALL');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      if (sourceFilter === 'HARDWARE' && incident.incidentSource !== 'HARDWARE_SENSOR') return false;
      if (sourceFilter === 'COMMUNITY' && incident.incidentSource !== 'COMMUNITY_REPORT') return false;
      if (severityFilter !== 'ALL' && incident.severity !== severityFilter) return false;
      return true;
    });
  }, [incidents, sourceFilter, severityFilter]);

  const activeCount = useMemo(
    () => incidents.filter((i) => i.status !== 'RESOLVED' && i.status !== 'CLOSED' && i.status !== 'FALSE_ALARM').length,
    [incidents]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Alert Feed"
        subtitle={`${activeCount} active emergencies in mountain corridor`}
      />

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        <View style={styles.tabGroup}>
          {(['ALL', 'HARDWARE', 'COMMUNITY'] as SourceFilter[]).map((tab) => {
            const active = sourceFilter === tab;
            return (
              <AnimatedPressable
                key={tab}
                onPress={() => setSourceFilter(tab)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                {tab === 'HARDWARE' && <Cpu size={13} color={active ? colors.textInverse : colors.textSecondary} style={{ marginRight: 4 }} />}
                {tab === 'COMMUNITY' && <Users size={13} color={active ? colors.textInverse : colors.textSecondary} style={{ marginRight: 4 }} />}
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {tab === 'ALL' ? 'All Alerts' : tab === 'HARDWARE' ? 'Hardware' : 'Community'}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.primary} />}
      >
        {filteredIncidents.length === 0 ? (
          <EmptyState
            title="No active alerts matching criteria"
            description="The mountain corridor is currently clear of reported hazards for this filter."
          />
        ) : (
          filteredIncidents.map((incident) => {
            const isHw = incident.incidentSource === 'HARDWARE_SENSOR';
            const severityTone =
              incident.severity === 'CRITICAL' || incident.severity === 'HIGH'
                ? 'danger'
                : incident.severity === 'MEDIUM'
                ? 'warning'
                : 'info';

            return (
              <AnimatedPressable
                key={incident.id}
                onPress={() => router.push(`/incident/${incident.id}` as any)}
                style={styles.alertCard}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.badgeRow}>
                    <StatusBadge
                      label={isHw ? 'HARDWARE SENSOR' : 'COMMUNITY REPORT'}
                      tone={isHw ? 'danger' : 'warning'}
                    />
                    <StatusBadge label={incident.severity} tone={severityTone} />
                    <StatusBadge label={incident.status} tone="unknown" />
                  </View>
                  <ChevronRight size={18} color={colors.textTertiary} />
                </View>

                <Text style={styles.alertTitle}>{incident.title}</Text>
                <Text style={styles.alertDescription} numberOfLines={2}>
                  {incident.description}
                </Text>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <MapPin size={13} color={colors.textTertiary} />
                    <Text style={styles.metaText}>
                      {incident.locationLabel || formatCoords(incident.latitude, incident.longitude)}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Clock size={13} color={colors.textTertiary} />
                    <Text style={styles.metaText}>{formatRelativeTime(incident.createdAt)}</Text>
                  </View>
                </View>
              </AnimatedPressable>
            );
          })
        )}
      </ScrollView>

      <BottomTabBar role={profile?.role ?? 'citizen'} />
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors, isDark: boolean) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colors.background,
    },
    filterRow: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tabGroup: {
      flexDirection: 'row',
      gap: Spacing.xs,
    },
    filterChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.sm,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterChipText: {
      fontSize: Typography.size.caption,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    filterChipTextActive: {
      color: colors.textInverse,
    },
    scroll: {
      flex: 1,
    },
    content: {
      padding: Spacing.md,
      gap: Spacing.sm,
      paddingBottom: 100,
    },
    alertCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.md,
      gap: Spacing.xs,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    badgeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    alertTitle: {
      fontSize: Typography.size.subhead,
      fontWeight: '700',
      color: colors.textPrimary,
      marginTop: 4,
    },
    alertDescription: {
      fontSize: Typography.size.bodySm,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    metaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 6,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: colors.borderSubtle,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    metaText: {
      fontSize: Typography.size.micro,
      color: colors.textTertiary,
    },
  });
}
