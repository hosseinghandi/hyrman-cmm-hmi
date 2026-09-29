export interface AddressGroup {
  id: string;
  name: string;
  addressIds: string[];
}

export interface TrackedAddress {
  id: string;
  address: string;
  enabled: boolean;
  database: string;
  displayName: string;
  groupIds?: string[];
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

export interface DataLoggerStatus {
  addresses: TrackedAddress[];
  groups: AddressGroup[];
}
