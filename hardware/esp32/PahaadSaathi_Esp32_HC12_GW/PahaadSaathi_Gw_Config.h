#pragma once
#include <Arduino.h>

// ============================================================
// PahaadSaathi ESP32 + HC-12 433 MHz Receiver & Cloud Gateway
// Connects to HC-12 over HardwareSerial, validates PS1 + CRC-16,
// persists events offline in LittleFS, and forwards over HTTPS + HMAC-SHA256
// to Supabase Edge Function `ingest-sensor-event`.
// ============================================================

// 1. Wi-Fi Credentials (EDIT THESE BEFORE FLASHING)
static const char WIFI_SSID[] = "iPhone (2)";
static const char WIFI_PASSWORD[] = "12345678";

// 2. Supabase Gateway Ingestion Endpoint & Secret
static const char GATEWAY_CODE[] = "PS-GW-ESP32-01";
static const char GATEWAY_INGEST_URL[] =
  "https://jboraykyklpzttnteobc.supabase.co/functions/v1/ingest-sensor-event";
// Must match Supabase Edge Function secret GATEWAY_INGEST_SECRET
static const char GATEWAY_INGEST_SECRET[] = "ps-dev-gw-hmac-secret-change-in-prod";

// 3. HC-12 UART Pinout on ESP32
// Standard ESP32 DevKit: Serial2 RX=GPIO16 (HC-12 TXD), TX=GPIO17 (HC-12 RXD)
// ESP32-C3: Serial1 RX=GPIO4 (HC-12 TXD), TX=GPIO5 (HC-12 RXD)
#if defined(ESP8266)
  static const int HC12_RX_PIN = 14; // NodeMCU D5
  static const int HC12_TX_PIN = 12; // NodeMCU D6
#elif defined(CONFIG_IDF_TARGET_ESP32C3)
  static const int HC12_RX_PIN = 4;
  static const int HC12_TX_PIN = 5;
#else
  static const int HC12_RX_PIN = 16;
  static const int HC12_TX_PIN = 17;
#endif

static const uint32_t HC12_BAUD = 9600;

// 4. Offline Queue & Sync Tuning
static const char QUEUE_FILE_PATH[] = "/ps_queue.jsonl";
#if defined(ESP8266)
  static const size_t MAX_QUEUED_EVENTS = 25; // Leave heap for BearSSL.
#else
  static const size_t MAX_QUEUED_EVENTS = 100;
#endif
static const uint32_t SYNC_INTERVAL_MS = 3000UL;
static const uint32_t WIFI_RETRY_INTERVAL_MS = 10000UL;

// 5. Audible Alert Buzzer on Gateway
// Connect Buzzer (+) to GPIO 23, (-) to GND
#define ENABLE_BUZZER 1
static const int GATEWAY_BUZZER_PIN = 23;
