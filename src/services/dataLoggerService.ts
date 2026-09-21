import type { HistorySample, TrackedAddress } from "../types/dataLogger";

const API_BASE = "http://localhost:3001";

export const dataLoggerService = {
  async getTrackedAddresses(): Promise<TrackedAddress[]> {
    const response = await fetch(`${API_BASE}/api/data-logger/status`);

    if (!response.ok) {
      throw new Error("Failed to get tracking status");
    }

    const result = await response.json();

    return result.data.addresses;
  },

  async startTracking(address: string): Promise<TrackedAddress> {
    const response = await fetch(`${API_BASE}/api/data-logger/start-tracking`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        address,
      }),
    });

    if (!response.ok) {
      const result = await response.json();

      throw new Error(result.error || "Failed to start tracking");
    }

    const result = await response.json();

    return result.data;
  },

  async removeTracking(address: string): Promise<void> {
    const response = await fetch(
      `${API_BASE}/api/data-logger/remove-tracking`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address,
        }),
      },
    );

    if (!response.ok) {
      const result = await response.json();

      throw new Error(result.error || "Failed to remove tracking");
    }
  },

  async getSamples(trackedAddressId: string): Promise<HistorySample[]> {
    const response = await fetch(
      `${API_BASE}/api/data-logger/samples/${trackedAddressId}`,
    );

    if (!response.ok) {
      throw new Error("Failed to get samples");
    }

    const result = await response.json();

    return result.data;
  },
};
