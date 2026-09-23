import fs from "fs";
import path from "path";

export interface TrackedAddress {
  id: string;
  address: string;
  enabled: boolean;
  displayName: string;
  database: string;
}

export interface DataLoggerConfig {
  addresses: TrackedAddress[];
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

  return JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
}

export function saveConfig(config: DataLoggerConfig) {
  ensureConfig();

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

  saveConfig(config);
}
