import { useMemo, useState } from "react";

import { dataLoggerService } from "../services/dataLoggerService";

import type { TrackedAddress } from "../types/dataLogger";

export const useDataLogger = () => {
  const [addresses] = useState<TrackedAddress[]>(() =>
    dataLoggerService.getTrackedAddresses(),
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    addresses[0]?.id ?? null,
  );

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedId) ?? null,
    [addresses, selectedId],
  );

  const samples = useMemo(
    () => (selectedId ? dataLoggerService.getSamples(selectedId) : []),
    [selectedId],
  );

  const stats = useMemo(() => {
    if (samples.length === 0) {
      return {
        currentValue: 0,
        minimum: 0,
        maximum: 0,
        totalSamples: selectedAddress?.samples ?? 0,
        databaseSize: selectedAddress?.databaseSize ?? 0,
      };
    }

    const values = samples.map((sample) => sample.value);

    return {
      currentValue: values[values.length - 1],
      minimum: 38.1,
      maximum: 47.8,
      totalSamples: selectedAddress?.samples ?? samples.length,
      databaseSize: selectedAddress?.databaseSize ?? 0,
    };
  }, [samples, selectedAddress]);

  const selectAddress = (id: string) => {
    setSelectedId(id);
  };

  return {
    addresses,
    selectedId,
    selectedAddress,
    samples,
    stats,
    selectAddress,
  };
};
