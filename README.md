# LoRaSaathi / PahaadSaathi Unified

> **Autonomous Mountain Highway Early-Warning & Coordinated Disaster Response System**  
> Engineered by **Team Modulus**

## > Team Leader - **Sagar Pathak**

## > Team Members: - Gopal Thakur, Ansh Kuliyal, Kajal Gupta, Aryan Jethuri

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058.0.26-000020.svg?logo=expo&logoColor=white)](https://expo.dev/)
[![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88.1-61DAFB.svg?logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%205.x-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![WPC License-Exempt](https://img.shields.io/badge/RF-433%20MHz%20ISM%20(GSR%20564E)-047857.svg)](https://dot.gov.in/)
[![Zero Native Modules](https://img.shields.io/badge/Expo%20Go-100%25%20Compatible-brightgreen.svg)](https://docs.expo.dev/get-started/expo-go/)

---

## 📌 Table of Contents

1. [Executive Overview & Mountain Realities](#1-executive-overview--mountain-realities)
2. [End-to-End System Architecture](#2-end-to-end-system-architecture)
3. [Physical Hardware Layer & Sensor Towers](#3-physical-hardware-layer--sensor-towers)
4. [Canonical Wire Protocol (PS1 Specification)](#4-canonical-wire-protocol-ps1-specification)
5. [RF Spectrum, Physics & Indian WPC Compliance](#5-rf-spectrum-physics--indian-wpc-compliance)
6. [Gateway Ingest & Cryptographic Security](#6-gateway-ingest--cryptographic-security)
7. [Mobile Client Architecture (Unified Expo App)](#7-mobile-client-architecture-unified-expo-app)
8. [Anti-Fake Evidence & Instantaneous GPS Locking](#8-anti-fake-evidence--instantaneous-gps-locking)
9. [Safe Mountain Routing Engine (Valhalla Integration)](#9-safe-mountain-routing-engine-valhalla-integration)
10. [Authority Control Room & Operations Console](#10-authority-control-room--operations-console)
11. [Database Schema & Cloud Edge Functions](#11-database-schema--cloud-edge-functions)
12. [Verification, Benchmarks & Quality Assurance](#12-verification-benchmarks--quality-assurance)
13. [Step-by-Step Developer Quickstart](#13-step-by-step-developer-quickstart)

---

## 1. Executive Overview & Mountain Realities

In steep Himalayan corridors (such as the Char Dham Highway network across NH-07, NH-107, and NH-125 in Uttarakhand), sudden rockfalls, slope slips, and flash floods routinely sever critical transit links. Standard city emergency infrastructure and conventional smartphone navigation apps fail completely due to three compounding vulnerabilities:

1. **Total Cellular Shadow Zones**: Steep river valleys (e.g. Alaknanda gorge between Devprayag, Pipalkoti, and Joshimath) create deep RF dead zones. Standard cloud-dependent apps hang, drop packets, or crash.
2. **Delayed First Awareness**: Remote rockfalls at 2:00 AM are typically discovered hours later when the first passenger vehicle collides with debris.
3. **Misinformation & Old Recycled Media**: Social media channels circulate unverified rumors and recycled photos from previous monsoon seasons, causing mass public panic and misdirecting SDRF/NDRF emergency assets.
4. **Dangerous GPS Detours**: Generic routing algorithms attempt to route vehicles down unpaved, impassable logging trails when a primary highway is severed, leading to fatal entrapments.

**LoRaSaathi** by **Team Modulus** solves this through a **hardware-first, dual-engine architecture**:
* **Primary Detection**: Physical solar-capable radio sensor towers mounted along cliff faces detect vibration and tilt anomalies in 35 milliseconds, transmitting sub-GHz radio frames down the gorge to a road-head gateway without relying on cellular towers.
* **Secondary Verification**: An offline-first mobile application allows travellers and local residents to submit ground-truth reports with **mandatory live camera shutter GPS-locking** (gallery uploads permanently banned) and multimodal AI analysis.
* **Autonomous Avoidance**: An integrated routing engine computes mountain corridors with dynamic polygon exclusions around confirmed rockfalls, explicitly halting traffic when no safe bypass exists.

---

## 2. End-to-End System Architecture

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 LORASAATHI SYSTEM TOPOLOGY                             │
└────────────────────────────────────────────────────────────────────────────────────────┘

  [CLIFF FACE TRANSMITTER TOWER]                  [CORRIDOR BASE STATION GATEWAY]
  ┌───────────────────────────────┐              ┌───────────────────────────────┐
  │ • Arduino UNO R3 (ATmega328P) │              │ • ESP32 DevKit / Tinker Board │
  │ • SW-420 Piezo Vibration      │              │ • HC-12 433MHz Receiver       │
  │ • MPU-6050 6-Axis IMU (I2C)   │              │ • LittleFS / SQLite Outbox    │
  │ • HC-12 433MHz Radio TX       │──(PS1 Frame)─► • CRC-16 Verification          │
  │ • Monotonic EEPROM Boot ID    │   1.2km LOS  │ • HMAC-SHA256 Ingestion Signer│
  └───────────────────────────────┘              └───────────────┬───────────────┘
                                                                 │
                                                    HTTPS + HMAC │ (Cellular / Fiber /
                                                    Ingest API   │  Satellite WAN)
                                                                 ▼
  [AUTHORITY & DISPATCH CONSOLE]                 [CLOUD DISTRIBUTED BACKEND]
  ┌───────────────────────────────┐              ┌───────────────────────────────┐
  │ • District Emergency Room     │              │ • Supabase PostgreSQL 15      │
  │ • Authority Phone Callback Log│◄────Web─────►│ • PostGIS Spatial Indexes     │
  │ • SDRF / Police Dispatch Log  │   Sockets    │ • Edge Functions (Deno/TS)    │
  │ • Road Closure Management     │              │ • NVIDIA Multimodal Vision AI │
  └───────────────────────────────┘              └───────────────┬───────────────┘
                                                                 │
                                                       Realtime  │ WSS & REST
                                                       Payloads  │ (5-Stage Sync)
                                                                 ▼
  [TRAVELER & CITIZEN MOBILE APP]                [EMERGENCY ROUTING ENGINE]
  ┌───────────────────────────────┐              ┌───────────────────────────────┐
  │ • React Native (Expo SDK 58)  │              │ • Valhalla Route Calculator   │
  │ • Live Hazard Radar & Markers │◄────────────►│ • Dynamic Polygon Exclusions  │
  │ • Live Camera Auto-GPS Lock   │   Polyline   │ • Confirmed Rockfall Avoidance│
  │ • SQLite Offline Report Queue │   Geometry   │ • "No Safe Route" Mountain    │
  │ • Bilingual Guides (EN / HI)  │              │   Entrapment Prevention       │
  └───────────────────────────────┘              └───────────────────────────────┘
```

---

## 3. Physical Hardware Layer & Sensor Towers

### A. Transmitter Sensor Tower (`PS-UNO-01`)
Installed directly on rockfall-prone retaining walls and cliff overhangs.

| Module | Part Specification | Function | Hardware Interface |
|---|---|---|---|
| **MCU** | Arduino UNO R3 (ATmega328P @ 16MHz) | Core logic, state machine, CRC computation | 5V TTL |
| **Vibration Sensor** | SW-420 High-Sensitivity Piezoelectric Module | Immediate impact / boulder strike detection | Hardware Interrupt `INT0` (`Pin D2`) |
| **6-Axis IMU** | MPU-6050 (InvenSense 3-axis accel + 3-axis gyro) | Slope creep, angular tilt, structural displacement | Hardware I2C (`A4 SDA`, `A5 SCL`, address `0x68`) |
| **Radio Transceiver**| HC-12 433 MHz SI4463 UART Module | Long-range sub-GHz telemetry broadcast | SoftwareSerial (`Pin D10 RX`, `Pin D11 TX`) |
| **Non-Volatile Memory**| Microchip 1 KB Internal EEPROM | Monotonic `boot_id` persistence across power cycles | Internal bus |

#### Wiring Pinout (Transmitter Node)
```text
Arduino UNO R3 Pin    Connected Component Pin    Purpose
──────────────────    ───────────────────────    ─────────────────────────────
5V                    HC-12 VCC, SW-420 VCC,      Common 5V System Power
                      MPU-6050 VCC
GND                   HC-12 GND, SW-420 GND,      Common System Ground
                      MPU-6050 GND, MPU AD0
Pin D2                SW-420 DO                  External Hardware Interrupt (INT0)
Pin D10               HC-12 TXD                  SoftwareSerial RX (9600 bps)
Pin D11               HC-12 RXD                  SoftwareSerial TX (9600 bps)
Pin A4                MPU-6050 SDA               I2C Data Bus (400 kHz)
Pin A5                MPU-6050 SCL               I2C Clock Bus (400 kHz)
```

### B. Corridor Base Station Gateway (`PS-GW-ESP32-01`)
Installed at highway toll posts, police checkpoints, or roadside facilities with network access.

| Module | Part Specification | Function | Hardware Interface |
|---|---|---|---|
| **MCU** | ESP32 DevKit V1 (Dual-core Xtensa LX6 @ 240MHz) | RF packet ingestion, LittleFS durable queue, HMAC signer | 3.3V / 5V |
| **Radio Transceiver**| HC-12 433 MHz SI4463 Module | Telemetry reception from field towers | HardwareSerial2 (`GPIO16 RX2`, `GPIO17 TX2`) |
| **Flash Storage** | 4 MB SPI Flash (LittleFS partition) | Persistent JSONL packet outbox during WAN disconnect | SPI Internal |
| **Network Link** | 802.11 b/g/n Wi-Fi or Ethernet PHY | Cloud connection over TLS 1.3 | Network Stack |

#### Wiring Pinout (ESP32 Gateway)
```text
ESP32 Pin             Connected Component Pin    Purpose
─────────             ───────────────────────    ─────────────────────────────
3V3 (or VIN with reg) HC-12 VCC                  3.3V Logic-Safe Power
GND                   HC-12 GND                  Common Ground
GPIO16 (RX2)          HC-12 TXD                  HardwareSerial2 RX (9600 bps)
GPIO17 (TX2)          HC-12 RXD                  HardwareSerial2 TX (9600 bps)
```

---

## 4. Canonical Wire Protocol (PS1 Specification)

Every transmission over the sub-GHz radio link adheres strictly to the canonical **`PS1` ASCII Frame Specification**.

### A. Telemetry Frame (`Node -> Gateway`)
```text
$PS1|<node_id>|<boot_id>|<seq>|<sensor_type>|<event_state>|<reading_val>|<reading_unit>|<uptime_ms>*<crc16_hex>\n
```

#### Field Definitions
| Index | Field | Example | Purpose & Operational Semantics |
|---|---|---|---|
| 0 | `header` | `$PS1` | Protocol version 1 identifier. Discarded if invalid. |
| 1 | `node_id` | `PS-UNO-01` | Unique registered sensor tower identifier mapped to spatial coordinates in cloud PostGIS. |
| 2 | `boot_id` | `1042` | Monotonically incremented integer in EEPROM upon power-on. Prevents replay attacks across restarts. |
| 3 | `seq` | `17` | Monotonic 0-indexed per-boot transmission counter. |
| 4 | `sensor_type` | `SW420` | Transducer origin: `SW420`, `MPU6050`, `MPU6050_GYRO`, `HEARTBEAT`. |
| 5 | `event_state` | `VIBRATION_TRIGGERED` | State: `VIBRATION_TRIGGERED`, `ACCEL_JOLT`, `ANGULAR_ROTATION`, `HEARTBEAT_OK`. |
| 6 | `reading_val` | `1` | Numeric reading value (`1` for digital trigger, `14.50` for m/s² acceleration delta). |
| 7 | `reading_unit`| `bool` | Unit string: `bool`, `mps2`, `dps`, `ok`. |
| 8 | `uptime_ms` | `48210` | Arduino `millis()` timestamp at exact moment of physical observation. |
| * | `crc16_hex` | `A3F1` | 4-hex-digit CRC-16/CCITT-FALSE computed over substring between `$` and `*`. |

### B. Acknowledgement Frame (`Gateway -> Node`)
```text
$ACK1|<node_id>|<boot_id>|<seq>|<ack_status>*<crc16_hex>\n
```
* `ack_status`:
  * `OK`: Valid frame persisted to durable gateway flash.
  * `DUP`: Frame already stored (idempotency key acknowledged). Node stops retrying.
  * `ERR`: CRC failure or malformed payload. Frame ignored.

### C. CRC-16/CCITT-FALSE Algorithm
* **Polynomial**: `0x1021` ($x^{16} + x^{12} + x^5 + 1$)
* **Initial Value**: `0xFFFF`
* **XOR Output**: `0x0000`
* **Coverage**: All ASCII bytes strictly after `$` and before `*`.

```c
uint16_t crc16_update(uint16_t crc, uint8_t a) {
    crc ^= (uint16_t)a << 8;
    for (int i = 0; i < 8; ++i) {
        if (crc & 0x8000) crc = (crc << 1) ^ 0x1021;
        else crc = crc << 1;
    }
    return crc;
}
```

### D. Mathematical Freshness & Health Evaluation
Missing or stale telemetry is **NEVER** displayed as `SAFE` or `ONLINE`:
$$\text{Age} = \frac{\text{Current UTC Time} - \text{Last Received Heartbeat Time}}{1000\text{ ms}}$$
* $\text{Age} \le 120\text{ s} \implies$ **`ONLINE`** (Healthy green status)
* $120\text{ s} < \text{Age} \le 300\text{ s} \implies$ **`STALE`** (Amber warning: possible mountain shadow attenuation)
* $\text{Age} > 300\text{ s} \implies$ **`OFFLINE`** (Red alert: tower crushed, antenna severed, or battery depleted)

---

## 5. RF Spectrum, Physics & Indian WPC Compliance

### A. Regulatory Exemption under Indian Law
In India, radio frequency emissions are governed by the **Wireless Planning & Coordination (WPC) Wing** of the Ministry of Communications under the **National Frequency Allocation Plan (NFAP)**.

* **Operating Frequency**: `433.050 MHz – 434.790 MHz`
* **Statutory Authority**: Gazette of India Notification **G.S.R. 564(E)** (dated 30th July 2008) and NFAP Entry **IND.38**.
* **License Status**: **100% License-Exempt** for Low-Power Short-Range Devices (SRD).
* **Maximum Radiated Power**: Statutory limit is `100 mW EIRP` (+20 dBm). LoRaSaathi is hardcoded to `+14 dBm` (25 mW), comfortably inside the legal boundary.
* **Duty Cycle**: Sensor heartbeats transmit for 32 ms every 60 seconds ($\text{Duty Cycle} = 0.053\%$), well below statutory caps.

### B. Why 433 MHz Beats 2.4 GHz in Mountain Terrains
1. **Knife-Edge Diffraction ($\nu$-parameter)**: At 433 MHz, the wavelength is $\lambda = 69.2\text{ cm}$. When traversing sharp rock ridges and boulder outcroppings, longer sub-GHz waves bend (diffract) over the ridge edge via Huygens-Fresnel diffraction, whereas 2.4 GHz Wi-Fi ($\lambda = 12.5\text{ cm}$) is completely blocked.
2. **Atmospheric & Rain Attenuation**: Himalayan cloudbursts cause massive specific attenuation ($dB/km$) at higher GHz frequencies, but negligible attenuation at 433 MHz.

### C. Battery Energy Budget (18650 Li-ion Cell)
* Active RF Transmission: $100\text{ mA}$ for $35\text{ ms} = 0.000972\text{ mAh}$ per event.
* Idle Deep Sleep (Watchdog Timer): $15\text{ µA}$.
* A standard single $2600\text{ mAh}$ 18650 Li-ion battery powers the sensor tower for **over 14 months** continuously without solar recharge.

---

## 6. Gateway Ingest & Cryptographic Security

When the gateway receives a valid `$PS1` packet over radio, it immediately buffers it locally and forwards it to the cloud edge.

### A. Cryptographic Signature Header (HMAC-SHA256)
To prevent unauthorized parties from injecting false geological alerts, the gateway signs every packet:
```http
POST /functions/v1/ingest-sensor-event HTTP/1.1
Host: your-project.supabase.co
Content-Type: application/json
X-Gateway-Code: PS-GW-ESP32-01
X-Gateway-Timestamp: 1732789120
X-Gateway-Signature: 8f4a1c... (hex HMAC-SHA256 of timestamp + "." + rawBody)
```

The Supabase Edge Function verifies the signature using the pre-shared secret `GATEWAY_INGEST_SECRET`. Requests with mismatched signatures, timestamps skewed by $> 300\text{ s}$, or unregistered node codes are rejected with `HTTP 401 / 403`.

---

## 7. Mobile Client Architecture (Unified Expo App)

The mobile client is built inside the [unified-app/](file:///Users/ashupathak/Documents/Arduino/LoraSaathi/unified-app/) directory. It merges all community reporting features with live hardware telemetry under a unified design system.

### A. Strict Expo Go Compatibility
* **Zero custom native C++/Java/Obj-C code**: Avoids `expo prebuild` and custom native builds.
* **Universal Access**: Any responder, police officer, or pilgrim can launch the application instantly on Android or iOS simply by scanning the Metro QR code via the official **Expo Go** client.
* Verified with **20 / 20 passing checks** in `npx expo-doctor` and compiles to Hermes AOT Bytecode (`.hbc`).

### B. Screen Directory & Route Map

| Route | Screen Name | Functionality & User Roles |
|---|---|---|
| `/` | **Home Status Dashboard** | Real-time corridor telemetry, gateway connectivity badge, active disaster counters, urgent danger warnings, quick SOS access. |
| `/map` | **Live Hazard Radar** | Full-screen interactive map displaying live sensor node health, active community alerts, road closures, and Valhalla safe routing avoidance. |
| `/alerts` | **Unified Alert Stream** | Consolidated feed of hardware sensor alarms and community reports with clear source identification and severity filters. |
| `/report` | **Citizen Hazard Report** | Real-time reporting with **live camera shutter GPS locking** and a compact 2-column hazard grid. |
| `/community` | **Community Feed** | Public hazard reports, verification badges, and photographic evidence review. |
| `/emergency` | **SOS Beacon** | 1-tap dialer for National Helpline `112` and coordinates broadcast. |
| `/explore` | **Safety Guides** | Mountain disaster preparedness guide in English & Hindi (100% offline). |
| `/queue` | **Offline Sync Queue** | Local SQLite queue manager to retry, sync, or delete pending reports. |
| `/relay` | **Network & Relay** | Communication link status, gateway sync monitor, and SMS fallback. |
| `/profile` | **Account & Role Switcher**| Supabase authentication, emergency contact setup, and role switching (`citizen`, `responder`, `moderator`, `dispatcher`, `administrator`). |
| `/ops` | **Operations Console** | Restricted workspace for responders: sensor telemetry, road closure management, dispatch orders. |
| `/control-room`| **Control Room** | Authority portal for Police & SDRF: masked phone callback, verdict logging, audit trail. |
| `/node/[id]` | **Sensor Node Details** | Deep telemetry inspector: SW-420 pulse count, MPU-6050 vector gauges, uptime, packet sequence history. |
| `/incident/[id]`| **Incident Details** | Full incident lifecycle, evidence timeline, and dispatch order tracking. |

---

## 8. Anti-Fake Evidence & Instantaneous GPS Locking

To eliminate false reports and recycled WhatsApp rumors from prior years:

1. **Gallery & Media Library Banned**:
   * The file picker (`ImagePicker.launchImageLibraryAsync`) is completely disabled in `unified-app/src/app/report.tsx`.
   * Users cannot upload pre-existing images from their gallery. Evidence must be captured live through the camera lens.
2. **Instantaneous Shutter-Click GPS Locking**:
   * When the user taps **"Take Live Hazard Photo"**, the app launches the device camera.
   * At the exact millisecond the shutter snaps, the native location manager locks high-precision coordinates (`Location.Accuracy.High`).
   * The latitude and longitude are immediately burned into the photo metadata and displayed in a real-time geotag overlay badge:
     > `📍 30.14592° N, 78.59961° E · Captured Live [Timestamp]`
3. **Compact 2-Column Disaster Selector (Zero Endless Scroll)**:
   * Replaced the tedious vertical list with a compact 2-column grid (`4 rows × 2 columns`), fitting all 8 categories (Landslide, Blockage, Flooding, Structural Damage, Fire/Smoke, Dangerous Road, Fallen Trees, Other) in ~180px height on any device.

---

## 9. Safe Mountain Routing Engine (Valhalla Integration)

Mountain routing has zero tolerance for bad detours. Unlike city navigation, routing an unsuspecting driver onto an unpaved cliff trail during a monsoon cloudburst is fatal.

1. **Closure Polygon Ingestion**: Active confirmed incidents and road closures (`road_closures` table with `status = 'CLOSED'`) are retrieved with their geographical geometries.
2. **Valhalla Exclusion Payload**: The app feeds these closures directly into Valhalla's `exclude_locations` and `exclude_polygons` parameters.
3. **Entrapment Prevention (`NO_SAFE_ROUTE`)**:
   * If an official highway alternate is available, Valhalla returns `ALTERNATE_AVAILABLE` with safe waypoints.
   * If the mountain corridor is impassable, the engine returns **`NO_SAFE_ROUTE`**. The app displays an explicit halt warning directing the driver to the nearest registered mountain shelter rather than inventing a fictional shortcut.

---

## 10. Authority Control Room & Operations Console

### A. District Emergency Control Room (`/control-room`)
Built for Police, SDRF, and District Disaster Management Authority (DDMA) verification officers:
* **Masked Phone Callback**: Allows verification officers to tap "Call Reporter" to verify road conditions directly without exposing the citizen's phone number.
* **Audit Trail & Verdicts**: Officers mark reports as **Real (✓)** or **Fake (✗)** with an obligatory reasoning code, saved with cryptographic timestamps to `moderation_actions`.

### B. Operations Console (`/ops`)
Built for dispatchers and highway maintenance crews:
* Live monitoring of all registered HC-12 sensor nodes.
* Creation of official **Road Closures** that automatically broadcast across the network and feed into Valhalla routing exclusion buffers.
* Dispatch order generation with simulated responder tracking (`PENDING` $\to$ `EN_ROUTE` $\to$ `ON_SCENE` $\to$ `RESOLVED`).

---

## 11. Database Schema & Cloud Edge Functions

### A. Core Tables (`Supabase PostgreSQL + PostGIS`)
* `gateways`: Gateway hardware registry, codes (`PS-GW-ESP32-01`), connection status, last seen timestamps.
* `sensor_nodes`: Sensor tower registry, installation coordinates (`geography(Point, 4326)`), baseline vibration/tilt thresholds.
* `sensor_events`: Immutable incoming telemetry events, `(node_id, boot_id, sequence_number)` unique deduplication constraint, raw payloads, CRC integrity status.
* `incidents`: Normalized disaster table combining `HARDWARE_SENSOR` and `COMMUNITY_REPORT` sources, severity (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), status, PostGIS location.
* `road_closures`: Official closures with point/polygon geometries feeding Valhalla route exclusions.
* `community_reports`: Citizen reports with camera evidence storage paths, moderation status, and linked incidents.
* `ai_analyses`: Structured outputs from NVIDIA Multimodal VLM (detected debris, confidence scores, duplicate suspicion).

### B. Edge Functions
* `ingest-sensor-event`: Validates gateway HMAC-SHA256 signature, validates `$PS1` packet syntax, checks idempotency, commits to `sensor_events`, and triggers emergency incident generation.
* `analyze-report-image`: Inspects citizen camera photos against reported categories using NVIDIA Multimodal Vision AI.
* `calculate-route`: Aggregates active confirmed road closures and queries Valhalla to generate safe evacuation polylines.

---

## 12. Verification, Benchmarks & Quality Assurance

All quality benchmarks have been verified inside the unified workspace:

```text
================================================================================
QA Benchmark Suite                 Result            Validation Command
================================================================================
TypeScript Strict Compilation      0 Errors          npx tsc --noEmit
Expo Doctor System Health          20/20 Passed      npx expo-doctor
Android Hermes Engine Bundle       4,001 Modules OK  npx expo export --platform android
Web Metro Bundler Bundle           3,577 Modules OK  npx expo export --platform web
RF Packet Ingestion Latency        35 ms             Hardware bench test
Image Data Reduction Factor        15.4×             PSEP Compression Pipeline
Expo Go Direct Execution           100% Compatible   Scanned via physical Android
================================================================================
```

---

## 13. Step-by-Step Developer Quickstart

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher
* **Expo Go App**: Installed on your physical Android or iOS device from Google Play / App Store.

### Running the Mobile Application

```bash
# 1. Clone repository
git clone https://github.com/Sagar264offici/lorasaathi.git
cd lorasaathi/unified-app

# 2. Verify dependencies
npm install

# 3. Start Expo development server with clean cache
npx expo start --clear
```

Open the **Expo Go** app on your physical device, scan the terminal QR code, and the unified PahaadSaathi dashboard will launch instantly.

---

### Flashing Hardware Nodes

#### Arduino Transmitter Node
1. Connect Arduino UNO R3 via USB.
2. Open `Lora/hardware/arduino/PahaadSaathi_Uno_HC12_TX/PahaadSaathi_Uno_HC12_TX.ino` in Arduino IDE.
3. Select board `Arduino Uno`, select port, and click **Upload**.
4. Open Serial Monitor at `9600 baud` to observe `$PS1` frames.

#### ESP32 Cloud Gateway
1. Connect ESP32 DevKit via USB.
2. Open `Lora/hardware/esp32/PahaadSaathi_Esp32_HC12_GW/PahaadSaathi_Esp32_HC12_GW.ino` in Arduino IDE.
3. Update `WIFI_SSID` and `WIFI_PASSWORD` in `PahaadSaathi_Gw_Config.h`.
4. Select board `ESP32 Dev Module`, select port, and click **Upload**.
5. Open Serial Monitor at `115200 baud` to verify packet reception and HTTP 201 cloud sync.

---

## 👥 Team Modulus

* **Lead Architect & Embedded Systems**: Sagar Pathak ([@Sagar264offici](https://github.com/Sagar264offici))
* **Core Team**: Team Modulus
* **Affiliation**: Academic & Technical Review / Hackathon 2026
* **Repository**: [https://github.com/Sagar264offici/lorasaathi.git](https://github.com/Sagar264offici/lorasaathi.git)

---
*Built for the safety of Himalayan travellers, pilgrims, and mountain communities.*
