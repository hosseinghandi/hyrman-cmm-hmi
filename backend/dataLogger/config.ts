import fs from "fs";
import path from "path";

export interface AddressGroup {
  id: string;
  name: string;
  addressIds: string[];
}

export interface TrackedAddress {
  id: string;
  address: string;
  enabled: boolean;
  displayName: string;
  database: string;
  groupIds?: string[];
}

export interface DataLoggerConfig {
  addresses: TrackedAddress[];
  groups?: AddressGroup[];
}

const DATA_DIR = path.join(process.cwd(), "data-logger");
const CONFIG_PATH = path.join(DATA_DIR, "config.json");

function ensureConfig() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(CONFIG_PATH)) {
    const initialConfig: DataLoggerConfig = {
      addresses: [],
      groups: [],
    };

    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify(initialConfig, null, 2),
      "utf-8",
    );
  }
}

export function getConfig(): DataLoggerConfig {
  ensureConfig();
  try {
    const parsed = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
    if (!Array.isArray(parsed.addresses)) {
      parsed.addresses = [];
    }
    if (!Array.isArray(parsed.groups)) {
      parsed.groups = [];
    }
    return parsed;
  } catch {
    return { addresses: [], groups: [] };
  }
}

export function saveConfig(config: DataLoggerConfig) {
  ensureConfig();
  if (!config.groups) {
    config.groups = [];
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), "utf-8");
}

export function addAddress(address: TrackedAddress) {
  const config = getConfig();
  config.addresses.push(address);
  saveConfig(config);
}

export function removeAddress(id: string) {
  const config = getConfig();
  config.addresses = config.addresses.filter((address) => address.id !== id);
  // Also clean up removed address from groups
  config.groups = (config.groups || []).map((group) => ({
    ...group,
    addressIds: group.addressIds.filter((addrId) => addrId !== id),
  }));
  saveConfig(config);
}

export function addGroup(group: AddressGroup): AddressGroup {
  const config = getConfig();
  if (!config.groups) {
    config.groups = [];
  }
  config.groups.push(group);
  saveConfig(config);
  return group;
}

export function updateGroup(
  id: string,
  name: string,
  addressIds: string[],
): AddressGroup | null {
  const config = getConfig();
  if (!config.groups) {
    config.groups = [];
  }
  const group = config.groups.find((g) => g.id === id);
  if (!group) {
    return null;
  }
  group.name = name;
  group.addressIds = addressIds;
  saveConfig(config);
  return group;
}

export function removeGroup(id: string): AddressGroup | null {
  const config = getConfig();
  if (!config.groups) {
    config.groups = [];
  }
  const target = config.groups.find((g) => g.id === id) || null;
  config.groups = config.groups.filter((g) => g.id !== id);

  // Also remove group ID from any tracked address groupIds
  config.addresses = config.addresses.map((addr) => ({
    ...addr,
    groupIds: addr.groupIds ? addr.groupIds.filter((gId) => gId !== id) : [],
  }));

  saveConfig(config);
  return target;
}
