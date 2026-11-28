# PahaadSaathi Unified Engineering Integration Audit

**Audit Date**: November 28, 2026  
**Parent Directory**: `/Users/ashupathak/Documents/Arduino/LoraSaathi`  
**Target Unified Directory**: `unified-app/`

---

## 1. Executive Summary

This audit assesses the two existing codebases:
1. **Community PahaadSaathi (`PahaadSaathi/`)**: Original community-focused mountain safety application featuring citizen reporting, AI photo verification, bilingual offline safety guides, control room moderation, district alerts, emergency SOS, and offline sync queues. (Expo SDK ~58.0.21, React 19.3.0, React Native 0.88.1).
2. **LoRa PahaadSaathi (`Lora/`)**: Advanced hardware-integrated mountain hazard detection application featuring point-to-point HC-12 433 MHz radio telemetry protocol (`PS1`), ESP32/Tinker gateway architecture, Supabase sensor event ingestion, Valhalla route calculation with road closure exclusions, ops dispatch console, sensor node telemetry tracking, and clean Expo Go compatibility. (Expo SDK ~58.0.21, React 19.3.0, React Native 0.88.1).

Both applications are built on **Expo SDK 58** (`~58.0.21`) with **React 19.3.0** and **React Native 0.88.1**. This common foundation avoids SDK mismatch and runtime conflicts.

The primary engineering integration objective is to produce **one single, unified, production-ready Expo application** in `unified-app` that runs directly in **Expo Go** via:
```bash
cd unified-app && npx expo start
```

---

## 2. Project Structures & Inventories

### A. Hardware Project (`Lora/`)
- **Version**: 2.1.0
- **Expo SDK**: 58.0.21 (`expo-router/entry`)
- **Key Modules**:
  - `src/types/domain.ts`: Canonical domain models (`SensorNode`, `Gateway`, `SensorEvent`, `Incident`, `RescueTeam`, `DispatchOrder`, `RoadClosure`).
  - `src/hooks/usePahaadSaathiData.ts`: Operational telemetry feed, PostgreSQL realtime change subscriptions, SQLite caching.
  - `src/hooks/useConnectivity.ts`: Network status detection & Supabase connectivity ping.
  - `src/features/hardware/hardwareService.ts`: Telemetry ingestion, freshness analysis (`ONLINE`, `ALERT`, `STALE`, `OFFLINE`).
  - `src/features/incidents/incidentService.ts`: Incident lifecycle, triage, dispatch.
  - `src/features/reporting/reportingService.ts`: Citizen reporting & evidence attachment.
  - `src/lib/valhalla/routing.ts` & `supabase/functions/_shared/valhallaRouting.ts`: Valhalla safe routing avoiding confirmed closures.
  - `src/lib/storage/sqliteStore.ts`: Local SQLite cache for offline resiliency.
  - `src/components/map/MountainMap.tsx`: React Native Maps with hardware sensor markers, incident markers, and hazard-avoidance routing.
  - `src/app/`: Stack router (`index.tsx`, `map.tsx`, `report.tsx`, `community.tsx`, `profile.tsx`, `emergency.tsx`, `ops/index.tsx`, `node/[id].tsx`, `incident/[id].tsx`).
  - `hardware/`: Arduino UNO TX firmware (`SW-420`, `MPU-6050`, `HC-12`), ESP32 gateway firmware (`PahaadSaathi_Esp32_HC12_GW`), and canonical `$PS1` protocol specification.

### B. Community Project (`PahaadSaathi/`)
- **Version**: 1.0.1
- **Expo SDK**: 58.0.21
- **Key Modules**:
  - `src/data/userStore.ts`: Supabase authentication state management (login, signup, session persistence).
  - `src/data/safetyGuides.ts` & `src/app/explore.tsx`: Comprehensive mountain safety guides in English and Hindi (100% offline accessible).
  - `src/app/login.tsx`, `src/app/signup.tsx`, `src/app/account.tsx`: Complete user authentication views.
  - `src/app/queue.tsx`: Offline report queue management with manual retry and deletion.
  - `src/app/control-room/index.tsx`: Emergency Control Room dashboard for verification officers (call reporter, verify/reject, audit log).
  - `src/app/moderator/`: Incident moderation workflow.
  - `src/app/resident/`: Resident area alert registration and local advisory feed.
  - `src/components/HazardVerificationStatus.tsx`: AI hazard analysis breakdown (confidence, detected objects, damage verdict).
  - `src/components/SafetyCardShare.tsx` & `src/app/hazard/share/[id].tsx`: Shareable visual emergency advisory card.
  - `src/lib/sms.ts` & `src/app/relay.tsx`: SMS gateway fallback relay.

---

## 3. Expo Go Compatibility Analysis & Dependency Resolution

### A. Conflicting or Incompatible Dependencies in `PahaadSaathi/`
1. **`munim-bluetooth`**:
   - *Issue*: Native Bluetooth library requiring Android/iOS native compilation. Incompatible with standard Expo Go.
   - *Resolution*: Remove `munim-bluetooth` from dependencies. Hardware communication is handled by the external ESP32 / Tinker gateway over LoRa/HC-12, while the mobile client communicates with the backend via HTTP REST, WebSockets, and Supabase client APIs. Any relay status UI will display network and gateway transport status gracefully.
2. **`./plugins/with-workmanager-proguard` & Android native directory**:
   - *Issue*: Custom prebuild Gradle configuration.
   - *Resolution*: Standardize on Expo SDK 58 managed config without native prebuild hooks.

### B. Unified Dependencies
The unified app will use pure JavaScript/TypeScript packages and standard Expo SDK 58 modules:
- `@expo-google-fonts/bricolage-grotesque`: `^0.4.1`
- `@expo-google-fonts/inter`: `^0.4.2`
- `@noble/hashes`: `^1.8.0`
- `@react-native-async-storage/async-storage`: `2.2.0`
- `@react-native-community/netinfo`: `12.0.1`
- `@supabase/supabase-js`: `^2.118.0`
- `expo`: `~58.0.21`
- `expo-camera`: `~58.0.14`
- `expo-constants`: `~58.0.14`
- `expo-file-system`: `~58.0.13`
- `expo-font`: `^58.0.12`
- `expo-image`: `~58.0.18`
- `expo-image-manipulator`: `~58.0.16`
- `expo-image-picker`: `~58.0.10`
- `expo-linear-gradient`: `~58.0.3`
- `expo-linking`: `~58.0.15`
- `expo-location`: `~58.0.20`
- `expo-router`: `~58.0.28`
- `expo-sharing`: `~58.0.21`
- `expo-sms`: `~58.0.2`
- `expo-splash-screen`: `~58.0.12`
- `expo-sqlite`: `~58.0.14`
- `expo-status-bar`: `~58.0.4`
- `expo-symbols`: `~58.0.4`
- `expo-system-ui`: `~58.0.7`
- `leaflet`: `^1.9.4`
- `lucide-react-native`: `^1.77.0`
- `react`: `19.3.0`
- `react-dom`: `19.3.0`
- `react-native`: `0.88.1`
- `react-native-gesture-handler`: `~3.3.0`
- `react-native-maps`: `1.29.11`
- `react-native-reanimated`: `4.7.1`
- `react-native-safe-area-context`: `~5.11.1`
- `react-native-screens`: `~4.30.0`
- `react-native-svg`: `15.16.0`
- `react-native-web`: `~0.21.4`
- `react-native-worklets`: `0.13.0`

---

## 4. Backend & Database Schema Consolidation

### A. Supabase Project Instances
- `Lora/.env` points to `https://jboraykyklpzttnteobc.supabase.co`
- `PahaadSaathi/.env` points to `https://ffateqhpdyotsypahapf.supabase.co`
- The `Lora` project contains the superset schema created on 2026-11-27:
  - `gateways`, `sensor_nodes`, `sensor_events`
  - `incidents` (supporting both `HARDWARE_SENSOR` and `COMMUNITY_REPORT`)
  - `incident_evidence`, `incident_timeline`
  - `rescue_teams`, `rescue_team_members`, `dispatch_orders`, `road_closures`
  - `community_reports`, `report_media`, `ai_analyses`, `moderation_actions`

### B. Normalization Layer
A single typed data adapter maps:
1. Hardware telemetry events (`sensor_events`) to active incidents and real-time dashboard alerts.
2. Citizen reports (`community_reports`) to community incidents.
3. Legacy report statuses (`reported`, `under_review`, `corroborated`, `confirmed_closure`, `resolved`, `rejected`) seamlessly into canonical incident states (`RECEIVED`, `UNDER_REVIEW`, `DISPATCHED`, `RESOLVED`).

---

## 5. Unified Navigation & Screen Architecture

The unified app implements a cohesive Expo Router file-system structure:

```
app/
├── _layout.tsx           # Global root layout, fonts, theme, safe area, network monitor
├── index.tsx             # Master Home Dashboard (active emergencies, gateway status, danger map, quick SOS)
├── map.tsx               # Unified Live Hazard Radar & Valhalla Routing (hardware + community markers)
├── alerts.tsx            # Consolidated Alerts Feed (hardware & community warnings)
├── report.tsx            # Citizen Hazard Reporting (GPS, photo upload, offline queue)
├── community.tsx         # Community Hazard Feed & Corroboration
├── emergency.tsx         # Emergency SOS Beacon & 112 Helpline
├── explore.tsx           # Mountain Safety Guides (Offline, Bilingual EN/HI)
├── queue.tsx             # Offline Report Sync Queue
├── relay.tsx             # Emergency Relay & Gateway Network Status
├── profile.tsx           # Unified User Profile & Role Switcher
├── login.tsx             # Citizen & Responder Login
├── signup.tsx            # Account Registration
├── incident/
│   └── [id].tsx          # Comprehensive Incident Detail & Evidence Timeline
├── node/
│   └── [id].tsx          # Sensor Node Detail & Realtime Telemetry
├── ops/
│   └── index.tsx         # Operations Console (Gateway status, Dispatching, Road closures)
├── control-room/
│   └── index.tsx         # Emergency Control Room (Authority verification, call callback)
├── moderator/
│   └── index.tsx         # Moderator Review Portal
└── resident/
    ├── register.tsx      # Resident registration
    └── alerts.tsx        # District emergency alerts
```

---

## 6. Migration & Integration Strategy

1. **Foundation Setup**:
   - Establish `unified-app` with `Lora`'s robust Expo 58 config and strict TypeScript configuration.
   - Configure one unified `.env.example` documenting all configuration keys.
2. **Core Domain & Services**:
   - Consolidate `src/types/` with unified domain models.
   - Consolidate `src/services/` for Supabase, telemetry, Valhalla routing, and offline storage.
3. **Screen Integration**:
   - Integrate Home Dashboard, Radar Map, Operations Console, Incident Details, and Node Details.
   - Integrate Community Reporting, Offline Queue, Bilingual Safety Guides, Control Room, and Auth.
4. **Verification & Quality Assurance**:
   - Validate with `npx tsc --noEmit`.
   - Validate Expo Go compatibility with `npx expo-doctor`.
   - Test bundler startup with `npx expo start`.
