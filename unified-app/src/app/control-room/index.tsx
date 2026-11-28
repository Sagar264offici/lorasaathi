import { AppModal as Modal } from '@/components/ui/AppModal';
import { useTheme } from '@/hooks/useTheme';
import { Field, FieldError } from '@/components/ui/Field';
import { AppPressable as Pressable } from '@/components/ui/AppPressable';
import { AppText as Text } from '@/components/ui/AppText';
import { HeaderButton, ScreenHeader } from '@/components/ui/ScreenHeader';
/**
 * PahaadSaathi — District Emergency Control Room (Full Rewrite)
 *
 * Features:
 * - Phone OTP login for Police / SDRF / DDMA officers
 * - Pending reports dashboard with reporter phone (masked)
 * - "Call Reporter" button for authority verification callback
 * - Real ✓ / Fake ✗ verdict with reason → stored in Supabase verification_log
 * - Audit log per report
 * - Bilingual EN / हिंदी
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Alert,
  Linking,

  ScrollView,
  StyleSheet,

  View,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Phone,
  CheckCircle,
  XCircle,
  ShieldCheck,
  RefreshCw,
  LogIn,
  MapPin,
  Clock,
  AlertTriangle,
  User,
  Sparkles,
  Eye,
} from 'lucide-react-native';

import { Palette, Radii, Spacing, Typography } from '@/theme/tokens';
import { supabase } from '@/lib/supabase';
import { t, strings, Lang } from '@/lib/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LANG_KEY = 'pahaadsaathi:lang';

// ── Authority Role Options
const AUTHORITY_ROLES = [
  { id: 'police', label: 'Police / पुलिस', color: Palette.infoBlue, bg: Palette.infoBlueLight },
  { id: 'sdrf', label: 'SDRF', color: Palette.clayPressed, bg: Palette.clayTint },
  { id: 'ddma', label: 'DDMA', color: Palette.saffron, bg: Palette.saffronLight },
  { id: 'admin', label: 'Admin / प्रशासन', color: Palette.verifiedGreen, bg: Palette.verifiedGreenLight },
];

type AuthorityRole = 'police' | 'sdrf' | 'ddma' | 'admin';

interface HazardReport {
  id: string;
  type: string;
  severity: string;
  status: string;
  location: string;
  description: string;
  lat?: number;
  lng?: number;
  reporter_phone?: string;
  reported_by?: string;
  created_at: string;
  photo_url?: string;
  corroboration_count?: number;
  ai_verification_status?: string | null;
  ai_verification_verdict?: string | null;
  ai_verification_result?: any;
}

interface VerificationLog {
  id: string;
  hazard_id: string;
  officer_id: string;
  action: 'called' | 'verified' | 'dismissed';
  reason?: string;
  created_at: string;
}

// Mask phone for display: +91 98XXX XX890
function maskPhone(phone: string): string {
  if (!phone || phone.length < 6) return '•••••••••••';
  return phone.slice(0, 4) + 'XXXXX' + phone.slice(-3);
}

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DistrictControlRoomScreen() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>('en');

  // ── Auth state
  const [authStep, setAuthStep] = useState<'phone' | 'otp' | 'role' | 'dashboard'>('phone');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [selectedRole, setSelectedRole] = useState<AuthorityRole>('police');
  const [, setOfficerName] = useState('');
  const [officerId, setOfficerId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // ── Dashboard state
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [verifyLogs, setVerifyLogs] = useState<Record<string, VerificationLog[]>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [activeReport, setActiveReport] = useState<HazardReport | null>(null);
  const [showVerdictModal, setShowVerdictModal] = useState(false);
  const [verdictType, setVerdictType] = useState<'verified' | 'dismissed'>('verified');
  const [verdictReason, setVerdictReason] = useState('');
  const [verdictLoading, setVerdictLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'pending' | 'all'>('pending');

  const { theme } = useTheme();
  const { background: bg, surface: cardBg, border: cardBorder, textPrimary, textSecondary } = theme;
  const [reportError, setReportError] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((v) => { if (v === 'hi' || v === 'en') setLang(v as Lang); });
  }, []);

  // ── Load pending reports
  const loadReports = useCallback(async (status = filterStatus) => {
    setRefreshing(true);
    setReportError('');
    try {
      const query = supabase
        .from('hazards')
        .select('*')
        .order('created_at', { ascending: false });
      if (status === 'pending') {
        query.in('status', ['reported', 'corroborated']);
      }
      const { data, error } = await query.limit(50);
      if (error) throw error;
      setReports((data ?? []) as HazardReport[]);
    } catch {
      setReportError(lang === 'en' ? 'Reports could not be refreshed. Try again.' : 'रिपोर्ट लोड नहीं हुईं। दोबारा प्रयास करें।');
    } finally {
      setRefreshing(false);
    }
  }, [filterStatus, lang]);

  // ── Load verification logs for a report
  const loadVerifyLogs = async (hazardId: string) => {
    try {
      const { data } = await supabase
        .from('verification_log')
        .select('*')
        .eq('hazard_id', hazardId)
        .order('created_at', { ascending: false });
      if (data) {
        setVerifyLogs((prev) => ({ ...prev, [hazardId]: data as VerificationLog[] }));
      }
    } catch { /* ignore */ }
  };

  // ── Auth: Send OTP
  const handleSendOtp = async () => {
    const phone = phoneInput.trim().startsWith('+') ? phoneInput.trim() : `+91${phoneInput.trim()}`;
    if (phone.length < 10) {
      setAuthError(lang === 'en' ? 'Enter a valid phone number.' : 'वैध फोन नंबर दर्ज करें।');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const { error } = await supabase.auth.signInWithOtp({ phone });
      if (error) throw error;
      setAuthStep('otp');
    } catch {
      setAuthError(lang === 'en' ? 'Could not send a verification code. Check the number and try again.' : 'कोड नहीं भेजा जा सका। नंबर जाँचकर दोबारा प्रयास करें।');
    } finally {
      setAuthLoading(false);
    }
  };

  // ── Auth: Verify OTP
  const handleVerifyOtp = async () => {
    const phone = phoneInput.trim().startsWith('+') ? phoneInput.trim() : `+91${phoneInput.trim()}`;
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setAuthError(lang === 'en' ? 'Enter the six-digit verification code.' : 'छह अंकों का सत्यापन कोड दर्ज करें।');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token: otpInput.trim(),
        type: 'sms',
      });
      if (error || !data.user) throw error ?? new Error('Missing verified session');
      if (data.user) {
        setOfficerId(data.user.id);
        setOfficerName(data.user.phone ?? phone);
      }
      setAuthStep('role');
    } catch {
      setAuthError(lang === 'en' ? 'Could not verify that code. Check it and try again.' : 'कोड का सत्यापन नहीं हुआ। जाँचकर दोबारा प्रयास करें।');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSelectRole = () => {
    setAuthStep('dashboard');
    void loadReports();
  };

  // ── Call Reporter
  const handleCallReporter = async (report: HazardReport) => {
    if (!report.reporter_phone) {
      Alert.alert(
        lang === 'en' ? 'No phone on file' : 'फोन नंबर उपलब्ध नहीं',
        lang === 'en' ? 'The reporter did not provide a phone number.' : 'रिपोर्टर ने फोन नंबर नहीं दिया।'
      );
      return;
    }
    // Log the call attempt
    try {
      await supabase.from('verification_log').insert({
        hazard_id: report.id,
        officer_id: officerId ?? 'unknown',
        action: 'called',
        created_at: new Date().toISOString(),
      });
      loadVerifyLogs(report.id);
    } catch { /* ignore */ }

    Linking.openURL(`tel:${report.reporter_phone}`);
  };

  // ── Open Verdict Modal
  const openVerdictModal = (report: HazardReport, type: 'verified' | 'dismissed') => {
    setActiveReport(report);
    setVerdictType(type);
    setVerdictReason('');
    setShowVerdictModal(true);
  };

  // ── Submit Verdict
  const handleSubmitVerdict = async () => {
    if (!activeReport) return;
    setVerdictLoading(true);
    try {
      // Update hazard status
      await supabase
        .from('hazards')
        .update({ status: verdictType === 'verified' ? 'verified' : 'rejected' })
        .eq('id', activeReport.id);

      if (verdictType === 'dismissed') {
        const { removeHazard } = await import('@/data/hazardStore');
        await removeHazard(activeReport.id, { reason: verdictReason.trim() || 'Dismissed as fake' });
      }

      // Publish real-time moderator verdict event over MQTT
      try {
        const { mqttClient } = await import('@/services/mqtt/MqttClient');
        await mqttClient.publishHazardUpdate(activeReport.id, {
          hazardId: activeReport.id,
          status: verdictType === 'verified' ? 'verified' : 'rejected',
          updatedBy: officerId || 'Authorized Moderator',
          updatedRole: 'moderator',
          reason: verdictReason.trim() || undefined,
          updatedAt: new Date().toISOString(),
        });
      } catch {}

      // Log the verdict
      await supabase.from('verification_log').insert({
        hazard_id: activeReport.id,
        officer_id: officerId ?? 'unknown',
        action: verdictType,
        reason: verdictReason.trim() || null,
        created_at: new Date().toISOString(),
      });

      setShowVerdictModal(false);
      setActiveReport(null);
      await loadReports();
      Alert.alert(
        verdictType === 'verified'
          ? (lang === 'en' ? 'Report Verified' : 'रिपोर्ट सत्यापित')
          : (lang === 'en' ? '✗ Report Dismissed' : '✗ रिपोर्ट खारिज'),
        lang === 'en'
          ? 'The action has been logged in the audit trail.'
          : 'यह कार्यवाही ऑडिट लॉग में दर्ज की गई है।'
      );
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Failed to submit verdict.');
    } finally {
      setVerdictLoading(false);
    }
  };

  const roleInfo = AUTHORITY_ROLES.find((r) => r.id === selectedRole);

  // ════════════════════════════════════════════
  // RENDER: Phone Login Step
  // ════════════════════════════════════════════
  if (authStep === 'phone') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
        <ScreenHeader title={t(strings.controlRoom, lang)} subtitle={lang === 'en' ? 'Officer access' : 'अधिकारी प्रवेश'}>
          <HeaderButton label="Toggle language" onPress={() => setLang(lang === 'en' ? 'hi' : 'en')}>
            <Text style={{ color: textPrimary, fontWeight: '700', fontSize: 12 }}>{lang === 'en' ? 'हिन्दी' : 'EN'}</Text>
          </HeaderButton>
        </ScreenHeader>

        <View style={styles.authContainer}>
          <View style={[styles.authCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.authIcon}>
              <ShieldCheck size={30} color={Palette.navy} />
            </View>
            <Text style={[styles.authTitle, { color: textPrimary }]}>
              {t(strings.officerLogin, lang)}
            </Text>
            <Text style={[styles.authSub, { color: textSecondary }]}>
              {lang === 'en'
                ? 'For Police, SDRF, DDMA & Admin officers only'
                : 'केवल पुलिस, SDRF, DDMA और प्रशासन अधिकारियों के लिए'}
            </Text>

            <Text style={[styles.inputLabel, { color: textSecondary }]}>
              {t(strings.phoneOtp, lang)}
            </Text>
            <Field label={t(strings.phoneOtp, lang)} showLabel={false} error={authError}
              value={phoneInput}
              onChangeText={(value) => { setPhoneInput(value); setAuthError(''); }}
              placeholder="+91 XXXXX XXXXX"
              placeholderTextColor={textSecondary}
              keyboardType="phone-pad"
              style={[styles.authInput, { color: textPrimary, borderColor: cardBorder }]}
            />

            <Pressable
              style={[styles.authBtn, { backgroundColor: theme.buttonPrimary }, authLoading && styles.authBtnDisabled]}
              onPress={handleSendOtp}
              disabled={authLoading}
            >
              {authLoading
                ? <ActivityIndicator color={Palette.white} />
                : <>
                    <LogIn size={18} color={Palette.white} />
                    <Text style={styles.authBtnText}>{t(strings.sendOtp, lang)}</Text>
                  </>}
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ════════════════════════════════════════════
  // RENDER: OTP Step
  // ════════════════════════════════════════════
  if (authStep === 'otp') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
        <ScreenHeader title={t(strings.controlRoom, lang)} subtitle={t(strings.enterOtp, lang)} onBack={() => setAuthStep('phone')} />

        <View style={styles.authContainer}>
          <View style={[styles.authCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <Text style={[styles.authTitle, { color: textPrimary }]}>
              {lang === 'en' ? 'Enter the OTP sent to' : 'OTP दर्ज करें — भेजा गया'}
            </Text>
            <Text style={[styles.authPhone, { color: Palette.navy }]}>{phoneInput}</Text>

            <Field label={lang === 'en' ? 'Verification code' : 'सत्यापन कोड'} error={authError} autoComplete="one-time-code"
              value={otpInput}
              onChangeText={(value) => { setOtpInput(value); setAuthError(''); }}
              placeholder="• • • • • •"
              placeholderTextColor={textSecondary}
              keyboardType="number-pad"
              maxLength={6}
              style={[styles.authInput, styles.otpInput, { color: textPrimary, borderColor: Palette.navy }]}
            />

            <Pressable
              style={[styles.authBtn, { backgroundColor: theme.buttonPrimary }, authLoading && styles.authBtnDisabled]}
              onPress={handleVerifyOtp}
              disabled={authLoading}
            >
              {authLoading
                ? <ActivityIndicator color={Palette.white} />
                : <Text style={styles.authBtnText}>{t(strings.verifyOtp, lang)}</Text>}
            </Pressable>

            <Pressable onPress={() => setAuthStep('phone')}>
              <Text style={[styles.resendText, { color: Palette.navyMuted }]}>
                {lang === 'en' ? '← Change number / Resend' : '← नंबर बदलें / दोबारा भेजें'}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ════════════════════════════════════════════
  // RENDER: Role Selection
  // ════════════════════════════════════════════
  if (authStep === 'role') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>
        <ScreenHeader title={t(strings.controlRoom, lang)}
          subtitle={lang === 'en' ? 'Select your authority' : 'अपनी प्राधिकरण चुनें'}
          onBack={() => setAuthStep('otp')} />

        <View style={styles.authContainer}>
          <View style={[styles.authCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <Text style={[styles.authSub, { color: textSecondary, marginBottom: Spacing.md }]}>
              {lang === 'en' ? 'This determines your verification authority level.' : 'यह आपका सत्यापन प्राधिकार स्तर निर्धारित करता है।'}
            </Text>

            {AUTHORITY_ROLES.map((role) => (
              <Pressable
                key={role.id}
                style={[
                  styles.roleOption,
                  { borderColor: selectedRole === role.id ? role.color : cardBorder,
                    backgroundColor: selectedRole === role.id ? role.bg : cardBg }
                ]}
                accessibilityRole="radio" accessibilityState={{ checked: selectedRole === role.id }}
                onPress={() => setSelectedRole(role.id as AuthorityRole)}
              >
                <ShieldCheck size={22} color={role.color} />
                <Text style={[styles.roleOptionText, { color: role.color }]}>{role.label}</Text>
                {selectedRole === role.id && <CheckCircle size={18} color={role.color} style={{ marginLeft: 'auto' }} />}
              </Pressable>
            ))}

            <Pressable style={[styles.authBtn, { marginTop: Spacing.md, backgroundColor: theme.buttonPrimary }]} onPress={handleSelectRole}>
              <Text style={styles.authBtnText}>
                {lang === 'en' ? 'Enter Control Room →' : 'नियंत्रण कक्ष में प्रवेश करें →'}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ════════════════════════════════════════════
  // RENDER: Dashboard
  // ════════════════════════════════════════════
  const pendingCount = reports.filter((r) => r.status === 'reported' || r.status === 'corroborated').length;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]}>

      <ScreenHeader title={t(strings.controlRoom, lang)} subtitle={roleInfo?.label}>
        <HeaderButton label="Refresh reports" onPress={() => { void loadReports(); }}>
          <RefreshCw size={18} color={textPrimary} />
        </HeaderButton>
      </ScreenHeader>

      {/* Stats Row */}
      <View style={[styles.statsRow, { backgroundColor: cardBg, borderBottomColor: cardBorder }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: pendingCount > 0 ? Palette.rescueRed : Palette.navy }]}>
            {pendingCount}
          </Text>
          <Text style={[styles.statLabel, { color: textSecondary }]}>
            {lang === 'en' ? 'Pending' : 'लंबित'}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: Palette.verifiedGreen }]}>
            {reports.filter((r) => r.status === 'verified').length}
          </Text>
          <Text style={[styles.statLabel, { color: textSecondary }]}>
            {lang === 'en' ? 'Verified' : 'सत्यापित'}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: Palette.slateMuted }]}>
            {reports.filter((r) => r.status === 'dismissed').length}
          </Text>
          <Text style={[styles.statLabel, { color: textSecondary }]}>
            {lang === 'en' ? 'Dismissed' : 'खारिज'}
          </Text>
        </View>
      </View>

      {/* Filter */}
      <View style={styles.filterRow}>
        {(['pending', 'all'] as const).map((f) => (
          <Pressable
            key={f}
            style={[styles.filterBtn, filterStatus === f && styles.filterBtnActive]}
            accessibilityState={{ selected: filterStatus === f }}
            onPress={() => {
              if (filterStatus === f) return;
              setFilterStatus(f);
              void loadReports(f);
            }}
          >
            <Text style={[styles.filterBtnText, filterStatus === f && styles.filterBtnTextActive]}>
              {f === 'pending'
                ? (lang === 'en' ? 'Pending' : 'लंबित')
                : (lang === 'en' ? 'All Reports' : 'सभी रिपोर्ट')}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Reports List */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {refreshing && <ActivityIndicator color={Palette.navy} style={{ marginVertical: 24 }} />}

        {!!reportError && <FieldError>{reportError}</FieldError>}
        {!refreshing && !reportError && reports.length === 0 && (
          <View style={styles.emptyState}>
            <CheckCircle size={48} color={Palette.verifiedGreen} />
            <Text style={[styles.emptyText, { color: textPrimary }]}>
              {lang === 'en' ? 'No pending reports' : 'कोई लंबित रिपोर्ट नहीं'}
            </Text>
          </View>
        )}

        {reports.map((report) => {
          const logs = verifyLogs[report.id] ?? [];
          const hasPhone = !!report.reporter_phone;
          const isVerified = report.status === 'verified';
          const isDismissed = report.status === 'dismissed';

          return (
            <View key={report.id} style={[styles.reportCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
              {/* Top Row */}
              <View style={styles.reportTopRow}>
                <View style={[styles.typeBadge, { backgroundColor: Palette.saffronLight }]}>
                  <AlertTriangle size={12} color={Palette.saffron} />
                  <Text style={styles.typeBadgeText}>{report.type}</Text>
                </View>
                <View style={[
                  styles.statusPill,
                  { backgroundColor: isVerified ? Palette.verifiedGreenLight : isDismissed ? Palette.subtle : Palette.rescueRedLight }
                ]}>
                  <Text style={[styles.statusPillText, {
                    color: isVerified ? Palette.verifiedGreen : isDismissed ? Palette.slateMuted : Palette.rescueRed
                  }]}>
                    {report.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Location */}
              {report.location && (
                <View style={styles.infoRow}>
                  <MapPin size={13} color={Palette.navyMuted} />
                  <Text style={[styles.infoText, { color: textPrimary }]} numberOfLines={2}>{report.location}</Text>
                </View>
              )}

              {/* Description */}
              <Text style={[styles.descText, { color: textSecondary }]} numberOfLines={3}>
                {report.description}
              </Text>

              {/* AI Verification Evidence Badge (if photo submitted) */}
              {report.photo_url && (
                <View style={styles.aiBadgeRow}>
                  <View style={styles.aiVerdictBadge}>
                    <Sparkles
                      size={13}
                      color={
                        report.ai_verification_verdict === 'CONSISTENT'
                          ? Palette.verifiedGreen
                          : report.ai_verification_verdict === 'INCONSISTENT'
                          ? Palette.rescueRed
                          : report.ai_verification_verdict === 'PARTIALLY_CONSISTENT'
                          ? Palette.saffron
                          : Palette.navyMuted
                      }
                    />
                    <Text
                      style={[
                        styles.aiVerdictText,
                        report.ai_verification_verdict === 'CONSISTENT' && { color: Palette.verifiedGreen },
                        report.ai_verification_verdict === 'INCONSISTENT' && { color: Palette.rescueRed },
                        report.ai_verification_verdict === 'PARTIALLY_CONSISTENT' && { color: Palette.saffron },
                      ]}
                      numberOfLines={1}
                    >
                      {report.ai_verification_status === 'processing'
                        ? (lang === 'en' ? 'AI: Analyzing Photo...' : 'एआई: विश्लेषण जारी...')
                        : report.ai_verification_verdict === 'CONSISTENT'
                        ? (lang === 'en' ? 'AI: Consistent with Photo' : 'एआई: तस्वीर से मेल खाता है')
                        : report.ai_verification_verdict === 'INCONSISTENT'
                        ? (lang === 'en' ? 'AI Alert: Photo Contradicts Report' : 'एआई अलर्ट: तस्वीर विपरीत है')
                        : report.ai_verification_verdict === 'PARTIALLY_CONSISTENT'
                        ? (lang === 'en' ? 'AI: Partial Visual Evidence' : 'एआई: आंशिक प्रमाण')
                        : report.ai_verification_verdict === 'INSUFFICIENT_EVIDENCE'
                        ? (lang === 'en' ? 'AI: Insufficient Photo Evidence' : 'एआई: अपर्याप्त प्रमाण')
                        : (lang === 'en' ? 'AI: Evidence Pending' : 'एआई: जांच लंबित')}
                    </Text>
                  </View>

                  <Pressable
                    style={styles.viewEvidenceBtn}
                    onPress={() => router.push(`/hazard/${report.id}` as any)}
                  >
                    <Eye size={12} color={Palette.navy} />
                    <Text style={styles.viewEvidenceBtnText}>
                      {lang === 'en' ? 'Evidence' : 'प्रमाण'}
                    </Text>
                  </Pressable>
                </View>
              )}

              {/* Reporter Phone */}
              <View style={[styles.phoneRow, { borderColor: cardBorder }]}>
                <User size={13} color={Palette.navyMuted} />
                <Text style={[styles.phoneLabel, { color: textSecondary }]}>
                  {lang === 'en' ? 'Reporter: ' : 'रिपोर्टर: '}
                </Text>
                <Text style={[styles.phoneValue, { color: hasPhone ? textPrimary : Palette.slateMuted }]}>
                  {hasPhone ? maskPhone(report.reporter_phone!) : (lang === 'en' ? 'No phone on file' : 'फोन उपलब्ध नहीं')}
                </Text>
                <Clock size={12} color={Palette.slateMuted} style={{ marginLeft: 'auto' }} />
                <Text style={styles.timeText}>{timeAgo(report.created_at)}</Text>
              </View>

              {/* Corroboration count */}
              {(report.corroboration_count ?? 0) > 0 && (
                <Text style={styles.corrobText}>
                  {report.corroboration_count} {lang === 'en' ? 'community corroborations' : 'सामुदायिक पुष्टियाँ'}
                </Text>
              )}

              {/* Audit Log (collapsed) */}
              {logs.length > 0 && (
                <View style={[styles.auditBox, { borderColor: cardBorder }]}>
                  <Text style={[styles.auditTitle, { color: Palette.navyMuted }]}>
                    {t(strings.auditLog, lang)}
                  </Text>
                  {logs.slice(0, 3).map((log) => (
                    <Text key={log.id} style={styles.auditEntry}>
                      {log.action.toUpperCase()}
                      {log.reason ? ` — ${log.reason}` : ''}
                      {' · '}{new Date(log.created_at).toLocaleTimeString()}
                    </Text>
                  ))}
                </View>
              )}

              {/* Action Buttons — only for unresolved reports */}
              {!isVerified && !isDismissed && (
                <View style={styles.actionRow}>
                  {/* Call Reporter */}
                  <Pressable
                    style={[styles.actionBtn, styles.callBtn, !hasPhone && styles.actionBtnDisabled]}
                    onPress={() => handleCallReporter(report)}
                    disabled={!hasPhone}
                  >
                    <Phone size={15} color={Palette.white} />
                    <Text style={styles.actionBtnText}>{t(strings.callToVerify, lang)}</Text>
                  </Pressable>

                  {/* Load logs then show verdicts */}
                  <Pressable
                    style={[styles.actionBtn, styles.verifyBtn]}
                    onPress={async () => {
                      await loadVerifyLogs(report.id);
                      openVerdictModal(report, 'verified');
                    }}
                  >
                    <CheckCircle size={15} color={Palette.white} />
                    <Text style={styles.actionBtnText}>{t(strings.markReal, lang)}</Text>
                  </Pressable>

                  <Pressable
                    style={[styles.actionBtn, styles.dismissBtn]}
                    onPress={async () => {
                      await loadVerifyLogs(report.id);
                      openVerdictModal(report, 'dismissed');
                    }}
                  >
                    <XCircle size={15} color={Palette.white} />
                    <Text style={styles.actionBtnText}>{t(strings.markFake, lang)}</Text>
                  </Pressable>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* ── Verdict Modal ── */}
      <Modal onRequestClose={() => setShowVerdictModal(false)} visible={showVerdictModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.verdictModal, { backgroundColor: cardBg }]}>
            <Text accessibilityRole="header" style={[styles.verdictTitle, { color: textPrimary }]}>
              {verdictType === 'verified'
                ? (lang === 'en' ? 'Confirm as REAL incident?' : 'वास्तविक घटना की पुष्टि करें?')
                : (lang === 'en' ? 'Dismiss incident report?' : 'रिपोर्ट खारिज करें?')}
            </Text>

            {activeReport && (
              <Text style={[styles.verdictReportSnippet, { color: textSecondary }]} numberOfLines={2}>
                {activeReport.type} · {activeReport.location}
              </Text>
            )}

            {verdictType === 'dismissed' && (
              <>
                <Text style={[styles.inputLabel, { color: textSecondary, marginTop: Spacing.md }]}>
                  {lang === 'en' ? 'Reason for dismissal (optional):' : 'खारिज करने का कारण (वैकल्पिक):'}
                </Text>
                <Field label={lang === 'en' ? 'Reason for dismissal (optional)' : 'खारिज करने का कारण (वैकल्पिक)'} showLabel={false}
                  value={verdictReason}
                  onChangeText={setVerdictReason}
                  placeholder={lang === 'en' ? 'e.g. No visible hazard upon verification call' : 'जैसे — कॉल पर पुष्टि नहीं हुई'}
                  placeholderTextColor={textSecondary}
                  multiline
                  style={[styles.authInput, styles.verdictInput, { color: textPrimary, borderColor: cardBorder }]}
                />
              </>
            )}

            <View style={styles.verdictBtns}>
              <Pressable style={[styles.verdictCancel, { borderColor: cardBorder }]} onPress={() => setShowVerdictModal(false)}>
                <Text style={{ color: textSecondary, fontWeight: '700' }}>{t(strings.cancel, lang)}</Text>
              </Pressable>
              <Pressable
                style={[styles.verdictConfirm, { backgroundColor: verdictType === 'verified' ? Palette.verifiedGreen : Palette.rescueRed }]}
                onPress={handleSubmitVerdict}
                disabled={verdictLoading}
              >
                {verdictLoading
                  ? <ActivityIndicator color={Palette.white} />
                  : <Text style={styles.authBtnText}>
                      {verdictType === 'verified'
                        ? (lang === 'en' ? 'Confirm Real ✓' : 'वास्तविक पुष्टि करें ✓')
                        : (lang === 'en' ? 'Dismiss Fake ✗' : 'नकली खारिज करें ✗')}
                    </Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1 },
  headerCenter:   { flex: 1, gap: 4 },
  statsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: Spacing.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: Typography.fontSize.headingSm,
  },
  statLabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.caption,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: Palette.line,
  },
  filterRow: {
    flexDirection: 'row',
    padding: Spacing.sm,
    gap: Spacing.xs,
    backgroundColor: Palette.canvas,
  },
  filterBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Palette.line,
    backgroundColor: Palette.white,
  },
  filterBtnActive: {
    backgroundColor: Palette.navy,
    borderColor: Palette.navy,
  },
  filterBtnText: {
    fontFamily: Typography.fontFamily.semibold,
    fontWeight: '600',
    fontSize: Typography.fontSize.bodySm,
    color: Palette.slate,
  },
  filterBtnTextActive: { color: Palette.white },

  scroll:         { flex: 1 },
  scrollContent:  { padding: Spacing.screenPadding, gap: Spacing.md, paddingBottom: 48 },

  reportCard: {
    borderRadius: 8,
    padding: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  reportTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  typeBadgeText: {
    fontFamily: Typography.fontFamily.semibold,
    fontWeight: '600',
    fontSize: Typography.fontSize.caption,
    color: Palette.saffronMuted,
  },
  statusPill: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusPillText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
  },
  infoText: {
    fontFamily: Typography.fontFamily.semibold,
    fontWeight: '600',
    fontSize: Typography.fontSize.bodyMd,
    flex: 1,
  },
  descText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.bodySm,
    lineHeight: Typography.lineHeight.bodySm,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderTopWidth: 1,
    paddingTop: Spacing.sm,
  },
  phoneLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.caption,
  },
  phoneValue: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: Typography.fontSize.caption,
  },
  timeText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: 10,
    color: Palette.slateMuted,
  },
  corrobText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.caption,
    color: Palette.navyMuted,
  },
  auditBox: {
    borderTopWidth: 1,
    paddingTop: Spacing.sm,
    gap: 3,
  },
  auditTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  auditEntry: {
    fontFamily: Typography.fontFamily.mono,
    fontSize: 10,
    color: Palette.slate,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    flexWrap: 'wrap',
    paddingTop: Spacing.xs,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 6,
    minWidth: 90,
  },
  actionBtnDisabled: { opacity: 0.4 },
  callBtn:    { backgroundColor: Palette.infoBlue },
  verifyBtn:  { backgroundColor: Palette.verifiedGreen },
  dismissBtn: { backgroundColor: Palette.rescueRed },
  actionBtnText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 11,
    color: Palette.white,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: Spacing.md,
  },
  emptyText: {
    fontFamily: Typography.fontFamily.semibold,
    fontWeight: '600',
    fontSize: Typography.fontSize.bodyLg,
  },

  // Auth screens
  authContainer: {
    flex: 1,
    padding: Spacing.screenPadding,
    justifyContent: 'center',
  },
  authCard: {
    borderRadius: 8,
    borderWidth: 1,
    width: '100%', maxWidth: 460, alignSelf: 'center',
    padding: Spacing.xxl,
    gap: Spacing.sm,
  },
  authIcon: {
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: Radii.sm,
    backgroundColor: Palette.navyTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  authTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: Typography.fontSize.headingSm,
    textAlign: 'center',
  },
  authPhone: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: Typography.fontSize.bodyLg,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  authSub: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.bodySm,
    textAlign: 'center',
    lineHeight: 18,
  },
  inputLabel: {
    fontFamily: Typography.fontFamily.semibold,
    fontWeight: '600',
    fontSize: Typography.fontSize.caption,
    marginTop: Spacing.sm,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  authInput: {
    borderWidth: 1.5,
    borderRadius: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontSize: Typography.fontSize.bodyLg,
    fontFamily: Typography.fontFamily.medium,
  },
  otpInput: {
    textAlign: 'center',
    fontSize: 28,
    letterSpacing: 12,
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
  },
  authBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.navy,
    paddingVertical: 16,
    borderRadius: 6,
    marginTop: Spacing.md,
  },
  authBtnDisabled: { opacity: 0.55 },
  authBtnText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: Typography.fontSize.bodyLg,
    color: Palette.white,
  },
  authError: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.bodySm,
    color: Palette.rescueRed,
    textAlign: 'center',
  },
  resendText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.bodySm,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },

  // Role selection
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 6,
    borderWidth: 2,
    marginBottom: Spacing.xs,
  },
  roleOptionText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: Typography.fontSize.bodyLg,
  },

  // Verdict modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  verdictModal: {
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    padding: Spacing.xxl,
    gap: Spacing.sm,
    paddingBottom: 48,
  },
  verdictTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: Typography.fontSize.headingSm,
    textAlign: 'center',
  },
  verdictReportSnippet: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.bodySm,
    textAlign: 'center',
  },
  verdictInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  verdictBtns: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  verdictCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radii.md,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  verdictConfirm: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: Radii.sm,
    backgroundColor: Palette.subtle,
    marginVertical: 4,
    gap: 8,
  },
  aiVerdictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  aiVerdictText: {
    fontFamily: Typography.fontFamily.semibold,
    fontWeight: '600',
    fontSize: Typography.fontSize.caption,
    color: Palette.slate,
  },
  viewEvidenceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.line,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  viewEvidenceBtnText: {
    fontFamily: Typography.fontFamily.bold,
    fontWeight: '700',
    fontSize: 11,
    color: Palette.navy,
  },
});
