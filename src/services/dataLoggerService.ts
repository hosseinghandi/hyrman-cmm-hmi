import type { HistorySample, TrackedAddress } from "../types/dataLogger";

export const dataLoggerService = {
  async getTrackedAddresses(backendUrl: string): Promise<TrackedAddress[]> {
    const response = await fetch(`${backendUrl}/api/data-logger/status`);

    if (!response.ok) {
      throw new Error("Failed to get tracking status");
    }

    const result = await response.json();

    return result.data.addresses;
  },

  async startTracking(
    address: string,
    displayName: string,
    backendUrl: string,
  ): Promise<TrackedAddress> {
    const response = await fetch(
      `${backendUrl}/api/data-logger/start-tracking`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address,
          displayName,
        }),
      },
    );

    if (!response.ok) {
      const result = await response.json();

      throw new Error(result.error || "Failed to start tracking");
    }

    const result = await response.json();

    return result.data;
  },

  async removeTracking(address: string, backendUrl: string): Promise<void> {
    const response = await fetch(
      `${backendUrl}/api/data-logger/remove-tracking`,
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

  async getSamples(
    trackedAddressId: string,
    backendUrl: string,
  ): Promise<HistorySample[]> {
    const response = await fetch(
      `${backendUrl}/api/data-logger/samples/${trackedAddressId}`,
    );

    if (!response.ok) {
      throw new Error("Failed to get samples");
    }

    const result = await response.json();

    return result.data;
  },
};
