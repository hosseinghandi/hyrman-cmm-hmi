import fs from "fs";
import path from "path";

import {
  addAddress,
  addGroup,
  getConfig,
  removeGroup,
  saveConfig,
  updateGroup as updateConfigGroup,
} from "./config.js";

import { saveSample, getSamples } from "./database.js";

import type { AddressGroup, TrackedAddress } from "./config.js";

const DATA_DIR = path.join(process.cwd(), "data-logger");

function createDatabaseName(address: string) {
  return `${address}.sqlite`;
}

export function startTracking(
  address: string,
  displayName: string,
  groupIds: string[] = [],
) {
  const config = getConfig();

  const existing = config.addresses.find((item) => item.address === address);

  if (existing) {
    existing.enabled = true;
    existing.displayName = displayName;
    existing.groupIds = Array.from(
      new Set([...(existing.groupIds || []), ...groupIds]),
    );

    saveConfig(config);

    // If groupIds were provided, also add address ID to those groups
    if (groupIds.length > 0 && config.groups) {
      config.groups.forEach((group) => {
        if (
          groupIds.includes(group.id) &&
          !group.addressIds.includes(existing.id)
        ) {
          group.addressIds.push(existing.id);
        }
      });
      saveConfig(config);
    }

    return existing;
  }

  const newId = crypto.randomUUID();
  const trackedAddress: TrackedAddress = {
    id: newId,
    address,
    enabled: true,
    displayName,
    database: createDatabaseName(address),
    groupIds: [...groupIds],
  };

  addAddress(trackedAddress);

  // If groupIds were provided, also add address ID to those groups
  if (groupIds.length > 0) {
    const updatedConfig = getConfig();
    if (updatedConfig.groups) {
      updatedConfig.groups.forEach((group) => {
        if (groupIds.includes(group.id) && !group.addressIds.includes(newId)) {
          group.addressIds.push(newId);
        }
      });
      saveConfig(updatedConfig);
    }
  }

  return trackedAddress;
}

export function updateAddressGroups(id: string, groupIds: string[]) {
  const config = getConfig();
  const address = config.addresses.find((item) => item.id === id);
  if (!address) {
    return null;
  }

  address.groupIds = [...groupIds];

  // Sync groups membership
  if (config.groups) {
    config.groups.forEach((group) => {
      const isSelected = groupIds.includes(group.id);
      const hasId = group.addressIds.includes(id);
      if (isSelected && !hasId) {
        group.addressIds.push(id);
      } else if (!isSelected && hasId) {
        group.addressIds = group.addressIds.filter((addrId) => addrId !== id);
      }
    });
  }

  saveConfig(config);
  return address;
}

export function createGroup(
  name: string,
  addressIds: string[] = [],
): AddressGroup {
  const newGroup: AddressGroup = {
    id: `group-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name,
    addressIds: [...addressIds],
  };
  return addGroup(newGroup);
}

export function updateGroup(
  id: string,
  name: string,
  addressIds: string[],
): AddressGroup | null {
  return updateConfigGroup(id, name, addressIds);
}

export function deleteGroup(id: string): AddressGroup | null {
  return removeGroup(id);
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

  // Also remove address ID from groups
  if (config.groups) {
    config.groups.forEach((group) => {
      group.addressIds = group.addressIds.filter(
        (id) => id !== trackedAddress.id,
      );
    });
  }

  saveConfig(config);

  // Remove database file
  const databasePath = path.join(DATA_DIR, trackedAddress.database);
  if (fs.existsSync(databasePath)) {
    fs.unlinkSync(databasePath);
  }
  const jsonPath = path.join(
    DATA_DIR,
    `${trackedAddress.database.replace(/\.sqlite$/, "")}.json`,
  );
  if (fs.existsSync(jsonPath)) {
    fs.unlinkSync(jsonPath);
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
