import fs from "fs";
import path from "path";

import { addAddress, getConfig, saveConfig } from "./config.js";

import { saveSample, getSamples } from "./database.js";

import type { TrackedAddress } from "./config.js";

const DATA_DIR = path.join(process.cwd(), "data-logger");

function createDatabaseName(address: string) {
  return `${address}.sqlite`;
}

export function startTracking(address: string, displayName: string) {
  const config = getConfig();

  const existing = config.addresses.find((item) => item.address === address);

  if (existing) {
    existing.enabled = true;
    existing.displayName = displayName;

    saveConfig(config);

    return existing;
  }

  const trackedAddress: TrackedAddress = {
    id: crypto.randomUUID(),
    address,
    enabled: true,
    displayName,
    database: createDatabaseName(address),
  };

  addAddress(trackedAddress);

  return trackedAddress;
}

export function removeTracking(address: string) {
  const config = getConfig();

  const trackedAddress = config.addresses.find(
    (item) => item.address === address,
  );

  if (!trackedAddress) {
    return null;
  }

  // Remove from config
  config.addresses = config.addresses.filter(
    (item) => item.id !== trackedAddress.id,
  );

  saveConfig(config);

  // Remove SQLite database
  const databasePath = path.join(DATA_DIR, trackedAddress.database);

  if (fs.existsSync(databasePath)) {
    fs.unlinkSync(databasePath);
  }

  return trackedAddress;
}

export function getTrackingStatus() {
  return getConfig();
}

export function recordValue(address: string, value: number) {
  const config = getConfig();

  const trackedAddress = config.addresses.find(
    (item) => item.address === address && item.enabled,
  );

  if (!trackedAddress) {
    return false;
  }

  // IMPORTANT:
  // Use the database filename, NOT the UUID.
  saveSample(trackedAddress.database, value);

  return true;
}

export function getHistory(id: string) {
  const config = getConfig();

  const trackedAddress = config.addresses.find((item) => item.id === id);

  if (!trackedAddress) {
    return [];
  }

  // IMPORTANT:
  // Resolve the UUID to the address-based database filename.
  return getSamples(trackedAddress.database);
}
