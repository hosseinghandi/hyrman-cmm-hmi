import { useEffect, useMemo, useRef, useState } from "react";

import { dataLoggerService } from "../services/dataLoggerService";

import type {
  AddressGroup,
  HistorySample,
  TrackedAddress,
  TrackingStats,
} from "../types/dataLogger";

const getBackendUrl = () => {
  return "";
};

const getWebSocketUrl = () => {
  if (typeof window === "undefined") return "ws://localhost:3000";
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}`;
};

const EMPTY_ARRAY: string[] = [];

export const useDataLogger = (
  selectedGroupIdOrAddressIds: string | string[] | null = null,
  serverSideRendering = false,
) => {
  const [addresses, setAddresses] = useState<TrackedAddress[]>([]);
  const [groups, setGroups] = useState<AddressGroup[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [samples, setSamples] = useState<HistorySample[]>([]);
  const [samplesByAddress, setSamplesByAddress] = useState<
    Record<string, HistorySample[]>
  >({});

  const [loading, setLoading] = useState(true);
  const [samplesLoading, setSamplesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const backendUrl = useMemo(() => getBackendUrl(), []);
  const backendWsUrl = useMemo(() => getWebSocketUrl(), []);

  /*
   * Resolve active group and effective address IDs for group inspection.
   */
  const activeGroup = useMemo(() => {
    if (typeof selectedGroupIdOrAddressIds === "string") {
      return groups.find((g) => g.id === selectedGroupIdOrAddressIds) ?? null;
    }
    return null;
  }, [selectedGroupIdOrAddressIds, groups]);

  const effectiveGroupAddressIds = useMemo(() => {
    if (Array.isArray(selectedGroupIdOrAddressIds)) {
      return selectedGroupIdOrAddressIds;
    }
    if (activeGroup) {
      return activeGroup.addressIds;
    }
    return EMPTY_ARRAY;
  }, [selectedGroupIdOrAddressIds, activeGroup]);

  const groupAddressIdsRef = useRef<string[]>(effectiveGroupAddressIds);
  useEffect(() => {
    groupAddressIdsRef.current = effectiveGroupAddressIds;
  }, [effectiveGroupAddressIds]);

  /*
   * Stable primitive string key for group address IDs to prevent unnecessary effect triggers.
   */
  const groupIdsKey = useMemo(
    () => [...effectiveGroupAddressIds].sort().join(","),
    [effectiveGroupAddressIds],
  );

  /*
   * Load tracked addresses and groups from backend.
   */
  const loadStatus = async () => {
    try {
      setError(null);
      const result = await dataLoggerService.getStatus(backendUrl);

      setAddresses(result.addresses);
      setGroups(result.groups);

      setSelectedId((currentSelectedId) => {
        const stillExists = result.addresses.some(
          (address) => address.id === currentSelectedId,
        );

        if (stillExists) {
          return currentSelectedId;
        }

        if (groupAddressIdsRef.current.length > 0) {
          return null;
        }

        return result.addresses[0]?.id ?? null;
      });
    } catch (err) {
      console.error("Failed to load data logger status:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load data logger status",
      );
    }
  };

  /*
   * Initialize tracked addresses and groups on mount or backendUrl change.
   */
  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await dataLoggerService.getStatus(backendUrl);

        if (cancelled) return;

        setAddresses(result.addresses);
        setGroups(result.groups);

        setSelectedId((currentSelectedId) => {
          const stillExists = result.addresses.some(
            (address) => address.id === currentSelectedId,
          );

          if (stillExists) return currentSelectedId;
          if (groupAddressIdsRef.current.length > 0) return null;

          return result.addresses[0]?.id ?? null;
        });
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to load data logger status:", err);
        setAddresses([]);
        setGroups([]);
        setSelectedId(null);

        setError(
          err instanceof Error
            ? err.message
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
      setSamples((prev) => (prev.length === 0 ? prev : []));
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

        if (cancelled) return;

        setSamples(result);
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to load samples:", err);
        setSamples([]);
        setError(err instanceof Error ? err.message : "Failed to load samples");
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
    if (effectiveGroupAddressIds.length === 0) {
      setSamplesByAddress((prev) =>
        Object.keys(prev).length === 0 ? prev : {},
      );
      return;
    }

    let cancelled = false;

    const loadGroupSamples = async () => {
      try {
        setSamplesLoading(true);

        const entries = await Promise.all(
          effectiveGroupAddressIds.map(async (id) => {
            const result = await dataLoggerService.getSamples(id, backendUrl);
            return [id, result] as const;
          }),
        );

        if (cancelled) return;

        setSamplesByAddress(Object.fromEntries(entries));
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to load group samples:", err);
        setSamplesByAddress({});
        setError(
          err instanceof Error ? err.message : "Failed to load group samples",
        );
      } finally {
        if (!cancelled) {
          setSamplesLoading(false);
        }
      }
    };

    void loadGroupSamples();

    return () => {
      cancelled = true;
    };
    // groupIdsKey is the stable serialized representation of effectiveGroupAddressIds
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupIdsKey, backendUrl]);

  /*
   * Data Logger WebSocket listener.
   */
  useEffect(() => {
    let cancelled = false;

    const ws = new WebSocket(`${backendWsUrl}/ws`);

    ws.onopen = () => {
      if (cancelled) return;
      console.log("Data Logger WebSocket connected:", `${backendWsUrl}/ws`);
    };

    ws.onmessage = (event) => {
      if (cancelled) return;

      try {
        const message = JSON.parse(event.data);
        const data = message.data;

        if (!data) return;

        if (message.type === "data-logger-error") {
          if (data.id !== selectedIdRef.current) return;
          setError(`Data Logger: ${data.error}`);
          return;
        }

        if (message.type === "data-logger-value") {
          const newSample: HistorySample = {
            id: Date.now(),
            timestamp: data.timestamp,
            value: data.value,
          };

          if (data.id === selectedIdRef.current) {
            setSamples((currentSamples) => [...currentSamples, newSample]);
          }

          if (groupAddressIdsRef.current.includes(data.id)) {
            setSamplesByAddress((current) => ({
              ...current,
              [data.id]: [...(current[data.id] ?? []), newSample],
            }));
          }
        }
      } catch (err) {
        console.error("Failed to process Data Logger WebSocket message:", err);
      }
    };

    ws.onerror = (err) => {
      if (cancelled) return;
      console.error("Data Logger WebSocket error:", err);
    };

    ws.onclose = () => {
      if (cancelled) return;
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
  const addTracking = async (
    address: string,
    displayName: string,
    groupIds: string[] = [],
  ) => {
    try {
      setError(null);

      const trackedAddress = await dataLoggerService.startTracking(
        address,
        displayName,
        backendUrl,
        groupIds,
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

      // Reload groups to reflect new address in groups if groupIds were supplied
      if (groupIds.length > 0) {
        const status = await dataLoggerService.getStatus(backendUrl);
        setGroups(status.groups);
      }

      setSelectedId(trackedAddress.id);
      setSamples([]);
    } catch (err) {
      console.error("Failed to start tracking:", err);
      const message =
        err instanceof Error ? err.message : "Failed to start tracking";
      setError(message);
      throw err;
    }
  };

  /*
   * Group CRUD operations persisted to backend.
   */
  const createGroup = async (name: string, addressIds: string[]) => {
    try {
      setError(null);
      const newGroup = await dataLoggerService.createGroup(
        name,
        addressIds,
        backendUrl,
      );
      setGroups((prev) => [...prev, newGroup]);
      return newGroup;
    } catch (err) {
      console.error("Failed to create group:", err);
      const message =
        err instanceof Error ? err.message : "Failed to create group";
      setError(message);
      throw err;
    }
  };

  const updateGroup = async (
    id: string,
    name: string,
    addressIds: string[],
  ) => {
    try {
      setError(null);
      const updated = await dataLoggerService.updateGroup(
        id,
        name,
        addressIds,
        backendUrl,
      );
      setGroups((prev) => prev.map((g) => (g.id === id ? updated : g)));
      return updated;
    } catch (err) {
      console.error("Failed to update group:", err);
      const message =
        err instanceof Error ? err.message : "Failed to update group";
      setError(message);
      throw err;
    }
  };

  const deleteGroup = async (id: string) => {
    try {
      setError(null);
      await dataLoggerService.deleteGroup(id, backendUrl);
      setGroups((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      console.error("Failed to delete group:", err);
      const message =
        err instanceof Error ? err.message : "Failed to delete group";
      setError(message);
      throw err;
    }
  };

  /*
   * Update address groups on backend and local state.
   */
  const updateAddressGroups = async (id: string, groupIds: string[]) => {
    try {
      setError(null);

      const updatedAddress = await dataLoggerService.updateAddressGroups(
        id,
        groupIds,
        backendUrl,
      );

      setAddresses((current) =>
        current.map((item) => (item.id === id ? updatedAddress : item)),
      );

      // Refresh groups list as membership changed
      const status = await dataLoggerService.getStatus(backendUrl);
      setGroups(status.groups);
    } catch (err) {
      console.error("Failed to update address groups:", err);
      const message =
        err instanceof Error ? err.message : "Failed to update address groups";
      setError(message);
      throw err;
    }
  };

  /*
   * Remove tracking.
   */
  const removeTracking = async (address: string) => {
    try {
      setError(null);

      const removedAddress = addresses.find((item) => item.address === address);

      await dataLoggerService.removeTracking(address, backendUrl);

      setAddresses((current) =>
        current.filter((item) => item.address !== address),
      );

      if (removedAddress) {
        setGroups((prev) =>
          prev.map((g) => ({
            ...g,
            addressIds: g.addressIds.filter((id) => id !== removedAddress.id),
          })),
        );
      }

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
    } catch (err) {
      console.error("Failed to remove tracking:", err);
      const message =
        err instanceof Error ? err.message : "Failed to remove tracking";
      setError(message);
      throw err;
    }
  };

  /*
   * Select address.
   */
  const selectAddress = (id: string | null) => {
    if (id === selectedId) return;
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
        avg: 0,
        minimum: 0,
        maximum: 0,
        totalSamples: 0,
        databaseSize: 0,
      };
    }

    const values = samples.map((sample) => sample.value);
    const getAverage = (arr: number[]) => {
      const positiveValues = arr.filter((value) => value > 0);
      return positiveValues.length === 0
        ? 0
        : positiveValues.reduce((sum, value) => sum + value, 0) /
            positiveValues.length;
    };

    return {
      avg: getAverage(values),
      minimum: Math.min(...values),
      maximum: Math.max(...values),
      totalSamples: values.length,
      databaseSize: 0,
    };
  }, [samples]);

  return {
    addresses,
    groups,
    selectedId,
    selectedAddress,
    activeGroup,

    samples,
    samplesByAddress,

    stats,

    loading,
    samplesLoading,

    error,

    selectAddress,
    addTracking,
    updateAddressGroups,
    createGroup,
    updateGroup,
    deleteGroup,
    removeTracking,
    clearError,

    reload: loadStatus,

    backendUrl,
    backendWsUrl,

    serverSideRendering,
  };
};
