export interface TrackedAddress {
  id: string;
  address: string;
  type: string;
  enabled: boolean;
  createdAt: string;

  samples: number;
  databaseSize: number;
  lastUpdate: string;
}

export interface HistorySample {
  id: number;
  trackedAddressId: string;
  timestamp: string;
  value: number;
}

export interface TrackingStats {
  currentValue: number;
  minimum: number;
  maximum: number;
  totalSamples: number;
  databaseSize: number;
}
