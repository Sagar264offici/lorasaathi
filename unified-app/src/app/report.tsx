import { ScreenHeader } from '@/components/ui/ScreenHeader';
import React, { useEffect, useMemo, useState } from 'react';
import { AppText as Text } from '@/components/ui/AppText';
import { Image, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import {
  Activity,
  AlertTriangle,
  Ban,
  Camera,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  Hammer,
  HelpCircle,
  Lock,
  MapPin,
  Mountain,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Trees,
} from 'lucide-react-native';
import { IconSizes, Spacing, Typography } from '@/theme/tokens';
import { COMMUNITY_HAZARD_CATEGORIES } from '@/constants/hazards';
import { HazardCategory } from '@/types/domain';
import { useConnectivity } from '@/hooks/useConnectivity';
import { usePahaadSaathiSession } from '@/hooks/usePahaadSaathiData';
import { submitCommunityReport } from '@/features/reporting/reportingService';
import { ContentSection } from '@/components/ui/ContentSection';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AnimatedPressable } from '@/components/ui/AnimatedPressable';
import { ThemeColors, useTheme } from '@/theme/ThemeContext';
import { BottomTabBar } from '@/components/navigation/BottomTabBar';

const CATEGORY_ICONS: Record<HazardCategory, React.ComponentType<{ size?: number; color?: string; style?: any }>> = {
  landslide_rockfall: Mountain,
  road_blockage: Ban,
  flooding_waterlogging: Droplets,
  structural_damage: Hammer,
  fire_smoke: Flame,
  dangerous_road_conditions: AlertTriangle,
  fallen_trees: Trees,
  vibration_anomaly: Activity,
  other: HelpCircle,
};

export default function ReportHazardScreen() {
  const { isOnline } = useConnectivity();
  const { profile } = usePahaadSaathiSession();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors, isDark), [colors, isDark]);

  const [category, setCategory] = useState<HazardCategory>('landslide_rockfall');
  const [description, setDescription] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [roadCondition, setRoadCondition] = useState('');
  const [latStr, setLatStr] = useState('');
  const [lonStr, setLonStr] = useState('');
  const [photo, setPhoto] = useState<{
    uri: string;
    mimeType: string | null;
    fileSize: number;
    capturedAt?: string;
    latitude?: number;
    longitude?: number;
  } | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [reviewAttempted, setReviewAttempted] = useState(false);
  const [previewStep, setPreviewStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; success?: boolean } | null>(null);
  const [gpsDetected, setGpsDetected] = useState(false);

  // Auto-detect GPS on initial load
  useEffect(() => {
    void detectGps(false);
  }, []);

  const detectGps = async (showFeedback = true) => {
    if (showFeedback) setFeedback(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (showFeedback) {
          setFeedback({ message: 'Location permission was denied. Please allow location access.' });
        }
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLatStr(pos.coords.latitude.toFixed(5));
      setLonStr(pos.coords.longitude.toFixed(5));
      setGpsDetected(true);
    } catch {
      if (showFeedback) {
        setFeedback({ message: 'GPS signal is weak. Try moving to an open area.' });
      }
    }
  };

  /**
   * Strictly Live Camera Capture with instantaneous GPS coordinate locking.
   * Gallery/Media picker is deliberately disabled to enforce physical presence & authentic evidence.
   */
  const captureLivePhotoWithGps = async () => {
    setFeedback(null);
    setCameraLoading(true);

    try {
      if (Platform.OS !== 'web') {
        const [camPerm, locPerm] = await Promise.all([
          ImagePicker.requestCameraPermissionsAsync(),
          Location.requestForegroundPermissionsAsync(),
        ]);

        if (camPerm.status !== 'granted') {
          setFeedback({ message: 'Camera permission is required to capture authentic hazard evidence.' });
          setCameraLoading(false);
          return;
        }

        if (locPerm.status !== 'granted') {
          setFeedback({ message: 'Location permission is required to geotag camera evidence.' });
        }
      }

      // Launch the camera directly (no gallery picker allowed)
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.85,
        allowsEditing: false,
      });

      if (result.canceled || !result.assets[0]) {
        setCameraLoading(false);
        return;
      }

      const asset = result.assets[0];

      // Immediately capture live coordinates at the exact instant the photo was snapped
      let snappedLat = latStr;
      let snappedLon = lonStr;

      try {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        snappedLat = pos.coords.latitude.toFixed(5);
        snappedLon = pos.coords.longitude.toFixed(5);
        setLatStr(snappedLat);
        setLonStr(snappedLon);
        setGpsDetected(true);
      } catch {
        // Fallback to last known position if High accuracy takes too long
        const fallback = await Location.getLastKnownPositionAsync();
        if (fallback) {
          snappedLat = fallback.coords.latitude.toFixed(5);
          snappedLon = fallback.coords.longitude.toFixed(5);
          setLatStr(snappedLat);
          setLonStr(snappedLon);
          setGpsDetected(true);
        }
      }

      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setPhoto({
        uri: asset.uri,
        mimeType: asset.mimeType ?? 'image/jpeg',
        fileSize: asset.fileSize ?? 0,
        capturedAt: timeStr,
        latitude: Number(snappedLat) || undefined,
        longitude: Number(snappedLon) || undefined,
      });
    } catch (err) {
      setFeedback({
        message: 'Unable to capture camera photo: ' + (err instanceof Error ? err.message : 'Camera unavailable'),
      });
    } finally {
      setCameraLoading(false);
    }
  };

  const lat = Number(latStr);
  const lon = Number(lonStr);
  const latitudeError = !latStr.trim() || !Number.isFinite(lat) || lat < -90 || lat > 90
    ? 'Enter a valid latitude (-90 to 90).'
    : undefined;
  const longitudeError = !lonStr.trim() || !Number.isFinite(lon) || lon < -180 || lon > 180
    ? 'Enter a valid longitude (-180 to 180).'
    : undefined;
  const descriptionError = description.trim().length < 4
    ? 'Describe the hazard and road passability.'
    : undefined;

  const validateReport = () => {
    setReviewAttempted(true);
    if (latitudeError || longitudeError || descriptionError) {
      setFeedback({ message: 'Please ensure valid coordinates and description before submitting.' });
      return null;
    }
    setFeedback(null);
    return { lat, lon };
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!profile) {
      setFeedback({ message: 'Please sign in from the Account tab to submit reports.' });
      return;
    }
    const coordinates = validateReport();
    if (!coordinates) return;
    const { lat, lon } = coordinates;

    setSubmitting(true);
    try {
      const result = await submitCommunityReport({
        userId: profile.id,
        isOnline,
        reportCategory: category,
        originalDescription: description,
        latitude: lat,
        longitude: lon,
        locationLabel: locationLabel.trim() || null,
        roadCondition: roadCondition.trim() || null,
        localPhotoUri: photo?.uri ?? null,
        localPhotoMime: photo?.mimeType ?? null,
        localPhotoSize: photo?.fileSize ?? 0,
      });

      setPreviewStep(false);
      setReviewAttempted(false);
      setDescription('');
      setPhoto(null);

      setFeedback({
        success: true,
        message: result.mode === 'SYNCED'
          ? 'Live hazard report submitted and queued for verification.'
          : 'Report saved locally in offline queue. Will sync automatically upon reconnection.',
      });
    } catch (err) {
      setFeedback({ message: err instanceof Error ? err.message : 'Unable to submit report.' });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategoryObj = COMMUNITY_HAZARD_CATEGORIES.find((c) => c.id === category);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Report a Hazard"
        subtitle="Live mountain safety reporting"
        actions={<StatusBadge label={isOnline ? 'Online' : 'Offline Queue Active'} tone={isOnline ? 'safe' : 'warning'} />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
      >
        {feedback?.success ? (
          <View accessibilityRole="alert" style={styles.feedbackSuccess}>
            <CheckCircle2 size={18} color={colors.safe} />
            <Text style={styles.feedbackSuccessText}>{feedback.message}</Text>
          </View>
        ) : null}

        {previewStep ? (
          <View>
            {feedback && !feedback.success ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {feedback.message}
              </Text>
            ) : null}
            <ContentSection style={{ marginBottom: Spacing.md }}>
              <StatusBadge
                label="CONFIRM REPORT DETAILS"
                tone="info"
                style={{ marginBottom: Spacing.sm }}
              />
              <Text style={styles.previewCategory}>{selectedCategoryObj?.label}</Text>
              <Text style={styles.previewDesc}>{description}</Text>
              <View style={styles.geotagBadgeConfirm}>
                <MapPin size={14} color={colors.primary} />
                <Text style={styles.previewMeta}>
                  GPS: {latStr}, {lonStr} {locationLabel ? `· ${locationLabel}` : ''}
                </Text>
              </View>

              {photo ? (
                <View style={styles.photoContainer}>
                  <Image
                    accessibilityLabel="Attached hazard photograph"
                    source={{ uri: photo.uri }}
                    style={styles.previewImg}
                    resizeMode="cover"
                  />
                  <View style={styles.geotagOverlay}>
                    <Lock size={12} color="#FFFFFF" />
                    <Text style={styles.geotagOverlayText}>
                      Geotagged Live: {latStr}, {lonStr}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.noPhotoText}>No photograph attached</Text>
              )}

              <View style={styles.previewBtns}>
                <Button
                  label="Edit Details"
                  onPress={() => setPreviewStep(false)}
                  variant="secondary"
                  style={{ flex: 1 }}
                />
                <Button
                  label="Submit Report"
                  onPress={handleSubmit}
                  loading={submitting}
                  style={{ flex: 1 }}
                  icon={<CheckCircle2 size={IconSizes.sm} color="#FFFFFF" />}
                />
              </View>
            </ContentSection>
          </View>
        ) : (
          <>
            {/* Step 1: Compact 2-Column Disaster Selector (No vertical scroll) */}
            <View style={styles.stepHeader}>
              <Text accessibilityRole="header" style={styles.sectionLabel}>
                1. SELECT DISASTER TYPE
              </Text>
            </View>
            <ContentSection style={styles.sectionCard}>
              <View style={styles.compactGrid}>
                {COMMUNITY_HAZARD_CATEGORIES.map((item) => {
                  const selected = category === item.id;
                  const Icon = CATEGORY_ICONS[item.id] || AlertTriangle;
                  return (
                    <AnimatedPressable
                      key={item.id}
                      onPress={() => setCategory(item.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={[
                        styles.gridTile,
                        selected && styles.gridTileSelected,
                      ]}
                    >
                      <Icon
                        size={16}
                        color={selected ? colors.textInverse : colors.primary}
                        style={{ marginRight: 6 }}
                      />
                      <Text
                        style={[
                          styles.gridTileText,
                          selected && styles.gridTileTextSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {item.label}
                      </Text>
                    </AnimatedPressable>
                  );
                })}
              </View>
              {selectedCategoryObj?.shortDesc ? (
                <View style={styles.selectedHintBox}>
                  <Text style={styles.selectedHintText}>
                    • {selectedCategoryObj.shortDesc}
                  </Text>
                </View>
              ) : null}
            </ContentSection>

            {/* Step 2: Live Camera & Instantaneous GPS Lock (Gallery disabled) */}
            <View style={styles.stepHeader}>
              <Text accessibilityRole="header" style={styles.sectionLabel}>
                2. LIVE EVIDENCE & COORDINATES
              </Text>
            </View>
            <ContentSection style={styles.sectionCard}>
              <View style={styles.securityBanner}>
                <ShieldCheck size={16} color={colors.safe} />
                <Text style={styles.securityBannerText}>
                  Gallery uploads are disabled to prevent fake reports. Taking a photo locks live GPS coordinates automatically.
                </Text>
              </View>

              {photo ? (
                <View style={styles.photoContainer}>
                  <Image
                    accessibilityLabel="Attached hazard photograph"
                    source={{ uri: photo.uri }}
                    style={styles.previewImg}
                    resizeMode="cover"
                  />
                  <View style={styles.geotagOverlay}>
                    <View style={styles.geotagBadge}>
                      <MapPin size={12} color="#FFFFFF" />
                      <Text style={styles.geotagOverlayText}>
                        {latStr}° N, {lonStr}° E
                      </Text>
                    </View>
                    <View style={styles.geotagBadge}>
                      <Clock size={12} color="#FFFFFF" />
                      <Text style={styles.geotagOverlayText}>
                        {photo.capturedAt || 'Live'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.photoActionsRow}>
                    <AnimatedPressable
                      onPress={captureLivePhotoWithGps}
                      style={styles.retakeBtn}
                      accessibilityRole="button"
                    >
                      <RotateCcw size={14} color={colors.primary} />
                      <Text style={styles.retakeBtnText}>Retake Photo & Relock GPS</Text>
                    </AnimatedPressable>
                    <AnimatedPressable
                      onPress={() => setPhoto(null)}
                      style={styles.removeBtn}
                      accessibilityRole="button"
                    >
                      <Trash2 size={14} color={colors.danger} />
                      <Text style={styles.removeBtnText}>Remove</Text>
                    </AnimatedPressable>
                  </View>
                </View>
              ) : (
                <AnimatedPressable
                  onPress={captureLivePhotoWithGps}
                  style={styles.cameraCaptureCard}
                  accessibilityRole="button"
                >
                  <View style={styles.cameraIconCircle}>
                    <Camera size={26} color={colors.primary} />
                  </View>
                  <Text style={styles.cameraMainLabel}>
                    {cameraLoading ? 'Opening Live Camera...' : 'Take Live Hazard Photo'}
                  </Text>
                  <Text style={styles.cameraSubLabel}>
                    GPS coordinates (Lat & Lon) are automatically captured at shutter click
                  </Text>
                </AnimatedPressable>
              )}

              {/* Coordinates display */}
              <View style={styles.coordDisplayRow}>
                <View style={styles.coordBox}>
                  <Text style={styles.coordLabel}>LATITUDE</Text>
                  <Text style={styles.coordValue}>{latStr || 'Auto on photo'}</Text>
                </View>
                <View style={styles.coordBox}>
                  <Text style={styles.coordLabel}>LONGITUDE</Text>
                  <Text style={styles.coordValue}>{lonStr || 'Auto on photo'}</Text>
                </View>
                <AnimatedPressable
                  onPress={() => detectGps(true)}
                  style={styles.refreshGpsBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Refresh GPS"
                >
                  <RefreshCw size={14} color={colors.primary} />
                </AnimatedPressable>
              </View>

              <TextField
                label="Landmark / Milepost (Optional)"
                value={locationLabel}
                onChangeText={setLocationLabel}
                placeholder="e.g. NH-07 Km 244 near Helang bridge"
              />
              <TextField
                label="Road Passability (Optional)"
                value={roadCondition}
                onChangeText={setRoadCondition}
                placeholder="e.g. Completely blocked, light vehicles only"
              />
            </ContentSection>

            {/* Step 3: Description */}
            <View style={styles.stepHeader}>
              <Text accessibilityRole="header" style={styles.sectionLabel}>
                3. OBSERVATION DETAILS
              </Text>
            </View>
            <ContentSection style={styles.sectionCard}>
              <TextField
                label="Hazard Description *"
                errorText={reviewAttempted ? descriptionError : undefined}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe size of boulder/debris, water depth, lane obstruction, or injuries..."
                multiline
              />
            </ContentSection>

            {feedback && !feedback.success ? (
              <View style={styles.errorBox}>
                <AlertTriangle size={15} color={colors.danger} />
                <Text style={styles.errorText}>{feedback.message}</Text>
              </View>
            ) : null}

            <Button
              label="Review & Submit Report"
              onPress={() => {
                if (validateReport()) setPreviewStep(true);
              }}
              style={styles.submitBtn}
            />
          </>
        )}
      </ScrollView>

      <BottomTabBar role={profile?.role} />
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors, _isDark: boolean) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      flex: 1,
    },
    content: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      padding: Spacing.md,
      paddingBottom: 110,
    },
    stepHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
      marginTop: 4,
    },
    sectionLabel: {
      fontSize: 11,
      fontWeight: '800',
      color: colors.textTertiary,
      letterSpacing: 0.8,
    },
    sectionCard: {
      marginBottom: Spacing.md,
      padding: Spacing.sm,
    },
    // Compact 2-column grid for zero endless scroll
    compactGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      justifyContent: 'space-between',
    },
    gridTile: {
      width: '49%',
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 10,
      borderRadius: 8,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
      minHeight: 44,
    },
    gridTileSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    gridTileText: {
      flex: 1,
      fontSize: Typography.size.caption,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    gridTileTextSelected: {
      color: colors.textInverse,
      fontWeight: '700',
    },
    selectedHintBox: {
      marginTop: 8,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 6,
      backgroundColor: colors.surfaceMuted,
    },
    selectedHintText: {
      fontSize: Typography.size.caption,
      color: colors.textSecondary,
      fontStyle: 'italic',
    },
    securityBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 10,
      borderRadius: 8,
      backgroundColor: colors.safeSoft,
      borderWidth: 1,
      borderColor: colors.safeBorder,
      marginBottom: Spacing.sm,
    },
    securityBannerText: {
      flex: 1,
      fontSize: 11,
      lineHeight: 15,
      color: colors.safe,
      fontWeight: '600',
    },
    cameraCaptureCard: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: Spacing.md,
      borderRadius: 12,
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
      marginBottom: Spacing.sm,
    },
    cameraIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
    },
    cameraMainLabel: {
      fontSize: Typography.size.bodySm,
      fontWeight: '700',
      color: colors.primary,
      marginBottom: 2,
    },
    cameraSubLabel: {
      fontSize: 11,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    photoContainer: {
      position: 'relative',
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: Spacing.sm,
    },
    previewImg: {
      width: '100%',
      height: 200,
      borderRadius: 12,
      backgroundColor: colors.surfaceInset,
    },
    geotagOverlay: {
      position: 'absolute',
      bottom: 8,
      left: 8,
      right: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 6,
    },
    geotagBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    geotagOverlayText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    photoActionsRow: {
      flexDirection: 'row',
      gap: Spacing.xs,
      marginTop: 8,
    },
    retakeBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 9,
      borderRadius: 8,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    },
    retakeBtnText: {
      fontSize: Typography.size.caption,
      fontWeight: '700',
      color: colors.primary,
    },
    removeBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: 9,
      paddingHorizontal: 12,
      borderRadius: 8,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
    },
    removeBtnText: {
      fontSize: Typography.size.caption,
      fontWeight: '700',
      color: colors.danger,
    },
    coordDisplayRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: Spacing.sm,
    },
    coordBox: {
      flex: 1,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    coordLabel: {
      fontSize: 9,
      fontWeight: '800',
      color: colors.textTertiary,
      letterSpacing: 0.5,
      marginBottom: 2,
    },
    coordValue: {
      fontSize: Typography.size.bodySm,
      fontWeight: '700',
      color: colors.textPrimary,
      fontFamily: Typography.fontFamily.mono,
    },
    refreshGpsBtn: {
      width: 44,
      height: 44,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    },
    errorBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      padding: 10,
      borderRadius: 8,
      backgroundColor: colors.dangerSoft,
      marginBottom: Spacing.sm,
    },
    errorText: {
      color: colors.danger,
      fontSize: Typography.size.caption,
      fontWeight: '600',
    },
    feedbackSuccess: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: 8,
      backgroundColor: colors.safeSoft,
      borderWidth: 1,
      borderColor: colors.safeBorder,
      marginBottom: Spacing.md,
    },
    feedbackSuccessText: {
      color: colors.safe,
      fontSize: Typography.size.caption,
      fontWeight: '700',
      flex: 1,
    },
    submitBtn: {
      marginTop: 4,
    },
    previewCategory: {
      fontSize: Typography.size.subhead,
      fontWeight: '800',
      color: colors.textPrimary,
      marginBottom: 4,
    },
    previewDesc: {
      fontSize: Typography.size.body,
      color: colors.textSecondary,
      marginBottom: Spacing.xs,
    },
    geotagBadgeConfirm: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: Spacing.xs,
    },
    previewMeta: {
      fontFamily: Typography.fontFamily.mono,
      fontSize: Typography.size.caption,
      color: colors.textSecondary,
    },
    noPhotoText: {
      fontSize: Typography.size.caption,
      color: colors.textTertiary,
      fontStyle: 'italic',
      marginVertical: 8,
    },
    previewBtns: {
      flexDirection: 'row',
      gap: Spacing.sm,
      marginTop: Spacing.md,
    },
  });
}
