import {
  mockHistorySamples,
  mockTrackedAddresses,
} from "../dataLogger/mockData";

import type { HistorySample, TrackedAddress } from "../types/dataLogger";

export const dataLoggerService = {
  getTrackedAddresses(): TrackedAddress[] {
    return mockTrackedAddresses;
  },

  getSamples(trackedAddressId: string): HistorySample[] {
    return mockHistorySamples.filter(
      (sample) => sample.trackedAddressId === trackedAddressId,
    );
  },
};
