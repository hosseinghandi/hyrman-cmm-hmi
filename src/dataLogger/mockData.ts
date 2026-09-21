import type { HistorySample, TrackedAddress } from "../types/dataLogger";

export const mockTrackedAddresses: TrackedAddress[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440000",
    address: "gDevices.gJoints.axis1.r1MotorTemperature",
    type: "REAL",
    enabled: true,
    createdAt: "2026-09-21T09:52:00Z",
    samples: 12453,
    databaseSize: 0.82,
    lastUpdate: "2s ago",
  },
  {
    id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    address: "gDevices.gJoints.axis2.r1MotorTemperature",
    type: "REAL",
    enabled: true,
    createdAt: "2026-09-21T09:53:00Z",
    samples: 8201,
    databaseSize: 0.51,
    lastUpdate: "1s ago",
  },
  {
    id: "a1b2c3d4-e29b-41d4-a716-446655440111",
    address: "gDevices.gJoints.axis3.r1MotorTemperature",
    type: "REAL",
    enabled: true,
    createdAt: "2026-09-21T09:54:00Z",
    samples: 5672,
    databaseSize: 0.43,
    lastUpdate: "3s ago",
  },
];

export const mockHistorySamples: HistorySample[] = [
  {
    id: 12449,
    trackedAddressId: "550e8400-e29b-41d4-a716-446655440000",
    timestamp: "2025-05-21T10:45:58",
    value: 40.8,
  },
  {
    id: 12450,
    trackedAddressId: "550e8400-e29b-41d4-a716-446655440000",
    timestamp: "2025-05-21T10:45:59",
    value: 41.5,
  },
  {
    id: 12451,
    trackedAddressId: "550e8400-e29b-41d4-a716-446655440000",
    timestamp: "2025-05-21T10:46:00",
    value: 42.1,
  },
  {
    id: 12452,
    trackedAddressId: "550e8400-e29b-41d4-a716-446655440000",
    timestamp: "2025-05-21T10:46:01",
    value: 41.7,
  },
  {
    id: 12453,
    trackedAddressId: "550e8400-e29b-41d4-a716-446655440000",
    timestamp: "2025-05-21T10:46:02",
    value: 42.3,
  },
];
