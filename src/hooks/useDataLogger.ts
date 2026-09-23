import { useEffect, useMemo, useRef, useState } from "react";

import { dataLoggerService } from "../services/dataLoggerService";

import type {
  HistorySample,
  TrackedAddress,
  TrackingStats,
} from "../types/dataLogger";

/*
 * The Data Logger backend runs on the same machine/PLC
 * as the HMI frontend.
 *
 * Example:
 *
 * HMI:     http://192.168.0.20
 * Backend: http://192.168.0.20:3001
 *
 * Another PLC:
 *
 * HMI:     http://192.168.0.30
 * Backend: http://192.168.0.30:3001
 *
 * No IP address needs to be hardcoded.
 */
const getBackendUrl = () => {
  return `${window.location.protocol}//${window.location.hostname}:3001`;
};

const getWebSocketUrl = (backendUrl: string) => {
  const url = new URL(backendUrl);

  const protocol = url.protocol === "https:" ? "wss:" : "ws:";

  return `${protocol}//${url.host}`;
};

export const useDataLogger = (
  groupAddressIds: string[] = [],
  serverSideRendering = false,
) => {
  const [addresses, setAddresses] = useState<TrackedAddress[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [samples, setSamples] = useState<HistorySample[]>([]);
  const [samplesByAddress, setSamplesByAddress] = useState<
    Record<string, HistorySample[]>
  >({});

  const [loading, setLoading] = useState(true);
  const [samplesLoading, setSamplesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedIdRef = useRef<string | null>(null);
  const groupAddressIdsRef = useRef<string[]>(groupAddressIds);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    groupAddressIdsRef.current = groupAddressIds;
  }, [groupAddressIds]);

  /*
   * Backend runs on the same host as the HMI.
   *
   * Example:
   * HMI:     http://192.168.0.20
   * Backend: http://192.168.0.20:3001
   */
  const backendUrl = useMemo(() => {
    return getBackendUrl();
  }, []);

  /*
   * WebSocket URL.
   */
  const backendWsUrl = useMemo(() => {
    return getWebSocketUrl(backendUrl);
  }, [backendUrl]);

  /*
   * Load tracked addresses.
   */
  const loadAddresses = async () => {
    try {
      setError(null);

      const result = await dataLoggerService.getTrackedAddresses(backendUrl);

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
   * Load tracked addresses when backend changes.
   */
  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await dataLoggerService.getTrackedAddresses(backendUrl);

        if (cancelled) {
          return;
        }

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
        if (cancelled) {
          return;
        }

        console.error("Failed to load data logger status:", error);

        setAddresses([]);
        setSelectedId(null);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load data logger status",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [backendUrl]);

  /*
   * Currently selected address.
   */
  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedId) ?? null,
    [addresses, selectedId],
  );

  /*
   * Load samples for selected address.
   */
  useEffect(() => {
    if (!selectedId) {
      setSamples([]);
      return;
    }

    let cancelled = false;

    const loadSamples = async () => {
      try {
        setSamplesLoading(true);

        const result = await dataLoggerService.getSamples(
          selectedId,
          backendUrl,
        );

        if (cancelled) {
          return;
        }

        setSamples(result);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("Failed to load samples:", error);

        setSamples([]);

        setError(
          error instanceof Error ? error.message : "Failed to load samples",
        );
      } finally {
        if (!cancelled) {
          setSamplesLoading(false);
        }
      }
    };

    void loadSamples();

    return () => {
      cancelled = true;
    };
  }, [selectedId, backendUrl]);

  /*
   * Load samples for group presentation.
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
            const result = await dataLoggerService.getSamples(id, backendUrl);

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
  }, [groupAddressIds, backendUrl]);

  /*
   * Data Logger WebSocket.
   *
   * The socket depends only on backendWsUrl.
   */
  useEffect(() => {
    let cancelled = false;

    const ws = new WebSocket(`${backendWsUrl}/ws`);

    ws.onopen = () => {
      if (cancelled) {
        return;
      }

      console.log("Data Logger WebSocket connected:", `${backendWsUrl}/ws`);
    };

    ws.onmessage = (event) => {
      if (cancelled) {
        return;
      }

      try {
        const message = JSON.parse(event.data);
        const data = message.data;

        if (!data) {
          return;
        }

        /*
         * Data Logger error.
         */
        if (message.type === "data-logger-error") {
          if (data.id !== selectedIdRef.current) {
            return;
          }

          setError(`Data Logger: ${data.error}`);

          return;
        }

        /*
         * New Data Logger value.
         */
        if (message.type === "data-logger-value") {
          const newSample: HistorySample = {
            id: Date.now(),
            timestamp: data.timestamp,
            value: data.value,
          };

          /*
           * Update selected address.
           */
          if (data.id === selectedIdRef.current) {
            setSamples((currentSamples) => [...currentSamples, newSample]);
          }

          /*
           * Update group presentation.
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
      if (cancelled) {
        return;
      }

      console.error("Data Logger WebSocket error:", error);
    };

    ws.onclose = () => {
      if (cancelled) {
        return;
      }

      console.log("Data Logger WebSocket disconnected");
    };

    return () => {
      cancelled = true;
      ws.close();
    };
  }, [backendWsUrl]);

  /*
   * Start tracking an address.
   */
  const addTracking = async (address: string, displayName: string) => {
    try {
      setError(null);

      const trackedAddress = await dataLoggerService.startTracking(
        address,
        displayName,
        backendUrl,
      );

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
   *
   * This removes the address and
   * deletes its SQLite database.
   */
  const removeTracking = async (address: string) => {
    try {
      setError(null);

      const removedAddress = addresses.find((item) => item.address === address);

      await dataLoggerService.removeTracking(address, backendUrl);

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
   * Select address.
   */
  const selectAddress = (id: string) => {
    if (id === selectedId) {
      return;
    }

    setSelectedId(id);
  };

  /*
   * Clear error.
   */
  const clearError = () => {
    setError(null);
  };

  /*
   * Statistics for selected address.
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

    backendUrl,
    backendWsUrl,

    serverSideRendering,
  };
};
