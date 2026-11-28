import AsyncStorage from '@react-native-async-storage/async-storage';
import { relayEngine } from './engine';
import type { RelayMessage } from './protocol';
import { addRelayedHazard, hazardTypes, type HazardType } from '@/data/hazardStore';

export type BLEDevice = { id: string; name?: string; localName?: string; serviceUUIDs?: string[]; rssi?: number };

export type BluetoothPeer = { id: string; name: string; connected: boolean; rssi?: number };
export type BluetoothRelayState = {
  enabled: boolean;
  available: boolean;
  status: 'off' | 'searching' | 'error';
  peers: BluetoothPeer[];
  error?: string;
};

const peers = new Map<string, BluetoothPeer>();
const listeners = new Set<(state: BluetoothRelayState) => void>();
let state: BluetoothRelayState = {
  enabled: false,
  available: false,
  status: 'off',
  peers: [],
  error: 'Direct BLE multi-hop mesh is delegated to external LoRa/HC-12 gateway for Expo Go compatibility.',
};

export function getBluetoothRelayState(): BluetoothRelayState {
  return state;
}

export function subscribeBluetoothRelay(listener: (state: BluetoothRelayState) => void) {
  listeners.add(listener);
  listener(state);
  return () => {
    listeners.delete(listener);
  };
}

function publish(next: Partial<BluetoothRelayState>) {
  state = { ...state, ...next, peers: [...peers.values()] };
  listeners.forEach((listener) => listener(state));
}

export async function startBluetoothRelay() {
  publish({
    enabled: true,
    available: true,
    status: 'searching',
    error: undefined,
  });
}

export async function stopBluetoothRelay() {
  publish({
    enabled: false,
    status: 'off',
  });
}

export async function resumeBluetoothRelay() {
  // Graceful no-op for Expo Go
}
