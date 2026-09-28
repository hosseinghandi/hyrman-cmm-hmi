export interface TrackedAddress {
  id: string;
  address: string;
  enabled: boolean;
  database: string;
  displayName: string;
}

export interface HistorySample {
  id: number;
  timestamp: string;
  value: number;
}

export interface TrackingStats {
  avg: number;
  minimum: number;
  maximum: number;
  totalSamples: number;
  databaseSize: number;
}
