import type { Client } from "ads-client";

import { getConfig } from "./config.js";
import { saveSample } from "./database.js";

type SendToFrontend = (type: string, data: unknown) => void;

let client: Client | null = null;
let sendToFrontend: SendToFrontend | null = null;

const pollingAddresses = new Set<string>();

const POLL_INTERVAL = 100000;

let polling = false;

export function initializeDataLogger(adsClient: Client, send: SendToFrontend) {
  client = adsClient;
  sendToFrontend = send;
}

export function addDataLoggerAddress(address: string) {
  if (pollingAddresses.has(address)) {
    return;
  }

  pollingAddresses.add(address);

  console.log(`Data logger address added: ${address}`);
}

export function removeDataLoggerAddress(address: string) {
  pollingAddresses.delete(address);

  console.log(`Data logger address removed: ${address}`);
}

export function stopDataLogger() {
  polling = false;
  pollingAddresses.clear();
  client = null;

  console.log("Data logger stopped");
}

/*
 * ----------------------------------------
 * VALIDATE ADS ADDRESS
 * ----------------------------------------
 *
 * This is called when the user clicks Add.
 *
 * It verifies:
 * 1. PLC is connected
 * 2. ADS address exists/readable
 * 3. Returned value is numeric or boolean
 *
 * Boolean values are converted:
 * true  -> 1
 * false -> 0
 */
export async function validateDataLoggerAddress(address: string) {
  if (!client) {
    throw new Error("PLC is not connected");
  }

  try {
    const result = await client.readValue(address);

    const value = result.value;

    if (typeof value !== "number" && typeof value !== "boolean") {
      throw new Error(
        `ADS address returned an unsupported value type: ${typeof value}`,
      );
    }

    // Convert boolean to number
    // true  -> 1
    // false -> 0
    const numericValue = typeof value === "boolean" ? Number(value) : value;

    return numericValue;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(
        `Unable to read ADS address "${address}": ${error.message}`,
      );
    }

    throw new Error(`Unable to read ADS address "${address}"`);
  }
}

/*
 * ----------------------------------------
 * START POLLING
 * ----------------------------------------
 */

export async function startDataLogger() {
  if (polling) {
    return;
  }

  if (!client) {
    throw new Error("PLC is not connected");
  }

  polling = true;

  console.log("Data logger polling started");

  while (polling) {
    const cycleStart = Date.now();

    for (const address of pollingAddresses) {
      await readAndStore(address);
    }

    const elapsed = Date.now() - cycleStart;

    const delay = Math.max(0, POLL_INTERVAL - elapsed);

    await new Promise<void>((resolve) => {
      setTimeout(resolve, delay);
    });
  }
}

/*
 * ----------------------------------------
 * READ + STORE
 * ----------------------------------------
 */

async function readAndStore(address: string) {
  if (!client) {
    return;
  }

  const config = getConfig();

  const trackedAddress = config.addresses.find(
    (item) => item.address === address && item.enabled,
  );

  if (!trackedAddress) {
    return;
  }

  try {
    const result = await client.readValue(address);

    const value = result.value;

    /*
     * ADS can return:
     * - number
     * - boolean
     *
     * Everything else is unsupported.
     */
    if (typeof value !== "number" && typeof value !== "boolean") {
      sendToFrontend?.("data-logger-error", {
        id: trackedAddress.id,
        address,
        error: `Unsupported value type: ${typeof value}`,
      });

      return;
    }

    const timestamp = new Date().toISOString();

    /*
     * ----------------------------------------
     * CONVERT BOOLEAN TO NUMBER
     * ----------------------------------------
     *
     * true  -> 1
     * false -> 0
     *
     * Numbers stay unchanged.
     */
    const numericValue = typeof value === "boolean" ? Number(value) : value;

    /*
     * ----------------------------------------
     * SAVE TO SQLITE
     * ----------------------------------------
     */
    saveSample(trackedAddress.database, numericValue);

    /*
     * ----------------------------------------
     * SEND TO FRONTEND
     * ----------------------------------------
     *
     * IMPORTANT:
     * Send numericValue, NOT the original
     * boolean value.
     *
     * This prevents errors such as:
     *
     * currentValue.toFixed is not a function
     */
    sendToFrontend?.("data-logger-value", {
      id: trackedAddress.id,
      address,
      value: numericValue,
      timestamp,
    });
  } catch (error) {
    /*
     * A temporary read failure should not
     * stop the Data Logger.
     */
    const message =
      error instanceof Error ? error.message : "Unknown ADS read error";

    console.error(`Data logger read failed: ${address}`, error);

    sendToFrontend?.("data-logger-error", {
      id: trackedAddress.id,
      address,
      error: message,
    });
  }
}
