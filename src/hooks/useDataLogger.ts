import { useEffect, useMemo, useRef, useState } from "react";

import { dataLoggerService } from "../services/dataLoggerService";

import type {
  HistorySample,
  TrackedAddress,
  TrackingStats,
} from "../types/dataLogger";

export const useDataLogger = () => {
  const [addresses, setAddresses] = useState<TrackedAddress[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [samples, setSamples] = useState<HistorySample[]>([]);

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
   * DATA LOGGER WEBSOCKET
   *
   * IMPORTANT:
   * Empty dependency array means this connection
   * is created once and is NOT recreated when
   * selectedId changes.
   */
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3001/ws");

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
         *
         * DO NOT clear the error here.
         */
        if (message.type === "data-logger-value") {
          if (data.id !== selectedIdRef.current) {
            return;
          }

          const newSample: HistorySample = {
            id: Date.now(),
            timestamp: data.timestamp,
            value: data.value,
          };

          setSamples((currentSamples) => [...currentSamples, newSample]);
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
