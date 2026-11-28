# PahaadSaathi Unified (Mobile Application)

> **Autonomous Mountain Safety & Early-Warning Platform**  
> Unified React Native & Expo mobile application combining physical hardware sensor network telemetry with community-powered hazard intelligence and emergency dispatch coordination.

---

## 1. Quick Start

Ensure you have Node.js 18+ installed.

```bash
# 1. Navigate to the unified application directory
cd unified-app

# 2. Start the Expo development server
npx expo start --clear
```

Scan the generated QR code using **Expo Go** on any physical Android or iOS device.

---

## 2. System Architecture & Product Philosophy

PahaadSaathi is designed around an **operational, hardware-first mountain safety architecture**:

1. **Hardware Detection (Primary Mechanism)**:
   - Field sensor towers (Arduino UNO R3 with SW-420 mechanical vibration sensor and MPU-6050 6-axis IMU).
   - Long-range radio link (HC-12 433 MHz transceiver running canonical `$PS1` frame protocol).
   - Base station gateway (ESP32 / Linux gateway service) parsing, deduplicating, and persisting frames before uploading over HMAC-SHA256 authenticated Supabase ingestion APIs.
   - Live telemetry, node operational status (`ONLINE`, `ALERT`, `STALE`, `OFFLINE`), and automatic incident dispatch.
2. **Community Intelligence (Secondary Mechanism)**:
   - Citizen hazard reporting with real-time GPS capture, photographic evidence, and low-bandwidth AI verification.
   - Community corroboration and moderation workflow.
   - Dual-language mountain safety guide (English / Hindi) with 100% offline access.
   - Offline report queue with durable SQLite storage and automatic retry synchronization upon network reconnection.
3. **Safe Mountain Routing**:
   - Integrated Valhalla routing engine with mountain corridor exclusion logic.
   - Confirmed rockfalls, landslides, and road closures are automatically built into polygon/point exclusions (`exclude_locations`, `exclude_polygons`).
   - The app never invents fictional alternate paths through unverified mountain terrain.

---

## 3. Screen Inventory & Route Map

The unified application uses Expo Router (`src/app/`) with unified bottom dock navigation and stack routing:

| Route | Title | Description | Primary Roles |
|---|---|---|---|
| `/` | **Home Status Dashboard** | Operational corridor metrics, hardware gateway health, active danger overview, emergency counters, and quick SOS beacon. | All |
| `/map` | **Live Hazard Radar** | Interactive map displaying sensor nodes, hardware alerts, community reports, active closures, and Valhalla safe route calculation. | All |
| `/alerts` | **Alerts Feed** | Consolidated feed of hardware and community hazard warnings with source identification and severity filters. | All |
| `/report` | **Citizen Reporting** | Manual hazard reporting with camera/photo upload, GPS coordinate acquisition, and offline queue. | All |
| `/community` | **Community Feed** | Public hazard reports, verification badges, and photographic evidence view. | All |
| `/emergency` | **SOS Beacon** | One-tap emergency dispatch, 112 helpline dialer, and emergency contact broadcast. | All |
| `/explore` | **Safety Guides** | Mountain disaster preparedness guide in English & Hindi (100% offline). | All |
| `/queue` | **Offline Queue** | View, retry, and manage pending unsynced hazard reports queued while offline. | All |
| `/relay` | **Network & Relay** | Communication link status, gateway synchronization status, and SMS fallback. | All |
| `/profile` | **Account & Profile** | User authentication (Supabase Auth), profile editing, role switcher, and theme settings. | All |
| `/ops` | **Operations Console** | Dispatch console for responders and administrators (sensor node telemetry, road closure management, dispatch orders). | Responders, Dispatchers, Admins |
| `/control-room` | **Control Room** | Authority verification workspace (call reporter, verify/reject reports, audit log). | Authorities, Moderators |
| `/moderator` | **Moderator Portal** | Citizen report review and moderation action console. | Moderators |
| `/node/[id]` | **Sensor Node Details** | Detailed sensor readings (SW-420 triggers, MPU6050 accelerometer/gyroscope, uptime, CRC integrity). | All |
| `/incident/[id]`| **Incident Details** | Complete incident lifecycle, evidence timeline, and dispatch order tracking. | All |
| `/hazard/[id]` | **Hazard Details** | Community report details, AI verification verdict, and safety card sharing. | All |

---

## 4. Environment Configuration

All client environment variables use the `EXPO_PUBLIC_` prefix to be safely bundled in Expo Go:

```env
# Supabase Cloud Configuration
EXPO_PUBLIC_SUPABASE_URL=https://jboraykyklpzttnteobc.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ao_FlmCoPSj7YzyRTZ3T4g_klBkqjR2

# Valhalla Routing Engine
EXPO_PUBLIC_VALHALLA_URL=https://valhalla1.openstreetmap.de

# Emergency Helpline & Gateway Ingestion
EXPO_PUBLIC_EMERGENCY_HELPLINE=112
EXPO_PUBLIC_SMS_GATEWAY_NUMBER=+919411112973
EXPO_PUBLIC_APP_ENV=development
```

---

## 5. Offline & Network Resilience Guarantees

- **No False Health Claims**: Telemetry staleness is computed mathematically: if a node misses heartbeats for >120s, it transitions to `STALE`; >300s transitions to `OFFLINE`. Stale data is never marked as `ONLINE` or `SAFE`.
- **Durable Offline Storage**: Offline community reports and operational data are stored locally in SQLite (`sqliteStore.ts` and `db.ts`). When connectivity returns, reports are automatically flushed.
- **Expo Go Native Safety**: All direct hardware radio communication is handled externally by the gateway. The client communicates via standard HTTP/REST, WebSockets, and Supabase client APIs, ensuring 100% Expo Go compatibility without custom native code.

---

## 6. Verification & Quality Assurance

Run these commands inside `unified-app/`:

```bash
# 1. Typecheck entire application
npx tsc --noEmit

# 2. Run Expo Doctor validation (20/20 checks passed)
npx expo-doctor

# 3. Test Metro Bundler
npx expo start --clear
```
