import { useEffect, useMemo, useRef, useState } from "react";

import { dataLoggerService } from "../services/dataLoggerService";

import type {
  HistorySample,
  TrackedAddress,
  TrackingStats,
} from "../types/dataLogger";

export const useDataLogger = (groupAddressIds: string[] = []) => {
  const [addresses, setAddresses] = useState<TrackedAddress[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Samples for the currently selected address.
  const [samples, setSamples] = useState<HistorySample[]>([]);

  // Samples for all addresses selected for group presentation.
  const [samplesByAddress, setSamplesByAddress] = useState<
    Record<string, HistorySample[]>
  >({});

  const [loading, setLoading] = useState(true);
  const [samplesLoading, setSamplesLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /*
   * Keep the currently selected address available
   * to the WebSocket without recreating the WebSocket.
   */
  const selectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const groupAddressIdsRef = useRef<string[]>(groupAddressIds);

  useEffect(() => {
    groupAddressIdsRef.current = groupAddressIds;
  }, [groupAddressIds]);

  /*
   * Load tracked addresses.
   */
  const loadAddresses = async () => {
    try {
      const result = await dataLoggerService.getTrackedAddresses();

      setAddresses(result);

      setSelectedId((currentSelectedId) => {
        const stillExists = result.some(
          (address) => address.id === currentSelectedId,
        );

        if (stillExists) {
          return currentSelectedId;
        }

        return result[0]?.id ?? null;
      });
    } catch (error) {
      console.error("Failed to load data logger status:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load data logger status",
      );
    }
  };

  /*
   * Initial load.
   *
   * This runs once.
   */
  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);

        await loadAddresses();
      } finally {
        setLoading(false);
      }
    };

    void initialize();
  }, []);

  /*
   * Selected address.
   */
  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedId) ?? null,
    [addresses, selectedId],
  );

  /*
   * Load historical samples when the selected
   * address changes.
   *
   * This does NOT restart the Data Logger.
   */
  useEffect(() => {
    if (!selectedId) {
      setSamples([]);
      return;
    }

    const loadSamples = async () => {
      try {
        setSamplesLoading(true);

        const result = await dataLoggerService.getSamples(selectedId);

        setSamples(result);
      } catch (error) {
        console.error("Failed to load samples:", error);

        setSamples([]);

        setError(
          error instanceof Error ? error.message : "Failed to load samples",
        );
      } finally {
        setSamplesLoading(false);
      }
    };

    void loadSamples();
  }, [selectedId]);

  /*
   * Load historical samples for all addresses
   * selected for group presentation.
   */
  useEffect(() => {
    if (groupAddressIds.length === 0) {
      setSamplesByAddress({});
      return;
    }

    let cancelled = false;

    const loadGroupSamples = async () => {
      try {
        const entries = await Promise.all(
          groupAddressIds.map(async (id) => {
            const result = await dataLoggerService.getSamples(id);

            return [id, result] as const;
          }),
        );

        if (cancelled) {
          return;
        }

        setSamplesByAddress(Object.fromEntries(entries));
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("Failed to load group samples:", error);

        setSamplesByAddress({});

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load group samples",
        );
      }
    };

    void loadGroupSamples();

    return () => {
      cancelled = true;
    };
  }, [groupAddressIds]);

  /*
   * DATA LOGGER WEBSOCKET
   *
   * IMPORTANT:
   * Empty dependency array means this connection
   * is created once and is NOT recreated when
   * selectedId changes.
   */
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("Data Logger WebSocket connected");
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        const data = message.data;

        if (!data) {
          return;
        }

        /*
         * ADS READ ERROR
         *
         * This error stays active until the user
         * explicitly presses OK.
         */
        if (message.type === "data-logger-error") {
          if (data.id !== selectedIdRef.current) {
            return;
          }

          setError(`Data Logger: ${data.error}`);

          return;
        }

        /*
         * NORMAL VALUE
         */
        if (message.type === "data-logger-value") {
          const newSample: HistorySample = {
            id: Date.now(),
            timestamp: data.timestamp,
            value: data.value,
          };

          /*
           * Selected address samples.
           */
          if (data.id === selectedIdRef.current) {
            setSamples((currentSamples) => [...currentSamples, newSample]);
          }

          /*
           * Group samples.
           *
           * Read the current group from the ref instead
           * of recreating the WebSocket every time
           * groupAddressIds changes.
           */
          if (groupAddressIdsRef.current.includes(data.id)) {
            setSamplesByAddress((current) => ({
              ...current,
              [data.id]: [...(current[data.id] ?? []), newSample],
            }));
          }
        }
      } catch (error) {
        console.error(
          "Failed to process Data Logger WebSocket message:",
          error,
        );
      }
    };

    ws.onerror = (error) => {
      console.error("Data Logger WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("Data Logger WebSocket disconnected");
    };

    return () => {
      ws.close();
    };
  }, []);

  /*
   * Add tracking.
   */
  const addTracking = async (address: string) => {
    try {
      setError(null);

      const trackedAddress = await dataLoggerService.startTracking(address);

      setAddresses((current) => {
        const existing = current.find((item) => item.id === trackedAddress.id);

        if (existing) {
          return current.map((item) =>
            item.id === trackedAddress.id ? trackedAddress : item,
          );
        }

        return [...current, trackedAddress];
      });

      setSelectedId(trackedAddress.id);

      setSamples([]);
    } catch (error) {
      console.error("Failed to start tracking:", error);

      const message =
        error instanceof Error ? error.message : "Failed to start tracking";

      setError(message);

      throw error;
    }
  };

  /*
   * Remove tracking.
   */
  const removeTracking = async (address: string) => {
    try {
      setError(null);

      const removedAddress = addresses.find((item) => item.address === address);

      await dataLoggerService.removeTracking(address);

      setAddresses((current) =>
        current.filter((item) => item.address !== address),
      );

      if (removedAddress?.id === selectedId) {
        const remainingAddresses = addresses.filter(
          (item) => item.address !== address,
        );

        setSelectedId(remainingAddresses[0]?.id ?? null);

        setSamples([]);
      }

      /*
       * Remove the deleted address from grouped samples.
       */
      if (removedAddress) {
        setSamplesByAddress((current) => {
          const next = { ...current };

          delete next[removedAddress.id];

          return next;
        });
      }
    } catch (error) {
      console.error("Failed to remove tracking:", error);

      const message =
        error instanceof Error ? error.message : "Failed to remove tracking";

      setError(message);

      throw error;
    }
  };

  /*
   * Change selected address.
   */
  const selectAddress = (id: string) => {
    if (id === selectedId) {
      return;
    }

    setSelectedId(id);
  };

  /*
   * ONLY the error dialog uses this.
   *
   * It does NOT reload anything.
   * It does NOT restart tracking.
   * It does NOT reconnect WebSocket.
   */
  const clearError = () => {
    setError(null);
  };

  /*
   * Statistics.
   */
  const stats: TrackingStats = useMemo(() => {
    if (samples.length === 0) {
      return {
        currentValue: 0,
        minimum: 0,
        maximum: 0,
        totalSamples: 0,
        databaseSize: 0,
      };
    }

    const values = samples.map((sample) => sample.value);

    return {
      currentValue: values[values.length - 1],
      minimum: Math.min(...values),
      maximum: Math.max(...values),
      totalSamples: values.length,
      databaseSize: 0,
    };
  }, [samples]);

  return {
    addresses,
    selectedId,
    selectedAddress,

    samples,
    samplesByAddress,

    stats,

    loading,
    samplesLoading,
    error,

    selectAddress,
    addTracking,
    removeTracking,

    clearError,

    reload: loadAddresses,
  };
};
