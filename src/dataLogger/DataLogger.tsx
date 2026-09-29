import { useMemo, useState } from "react";

import { useDataLogger } from "../hooks/useDataLogger";

import DataLoggerErrorDialog from "./DataLoggerErrorDialog";
import HistoryChart from "./HistoryChart";
import RecentSamples from "./RecentSamples";
import TrackedAddresses from "./TrackedAddresses";

interface DataLoggerProps {
  serverSideRender: boolean;
}

const DataLogger = ({ serverSideRender }: DataLoggerProps) => {
  // Multi-group Selection and View State
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [dataLimit, setDataLimit] = useState<number>(50);

  const {
    addresses,
    groups,
    selectedId,
    selectedAddress,
    activeGroup,
    samples,
    samplesByAddress,
    stats,
    loading,
    error,
    selectAddress,
    addTracking,
    removeTracking,
    createGroup,
    updateGroup,
    deleteGroup,
    clearError,
  } = useDataLogger(selectedGroupId, serverSideRender);

  // Group Management Actions (persisted to backend)
  const handleSelectGroup = (groupId: string) => {
    setSelectedGroupId(groupId);
  };

  const handleCreateGroup = async (name: string, addressIds: string[]) => {
    try {
      const newGroup = await createGroup(name, addressIds);
      setSelectedGroupId(newGroup.id);
    } catch (err) {
      console.error("Failed to create group:", err);
    }
  };

  const handleUpdateGroup = async (
    groupId: string,
    name: string,
    addressIds: string[],
  ) => {
    try {
      await updateGroup(groupId, name, addressIds);
    } catch (err) {
      console.error("Failed to update group:", err);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    try {
      await deleteGroup(groupId);
      if (selectedGroupId === groupId) {
        setSelectedGroupId(null);
      }
    } catch (err) {
      console.error("Failed to delete group:", err);
    }
  };

  // Determine current main view display target
  const displayTitle = activeGroup
    ? activeGroup.name
    : selectedAddress?.displayName;
  const isGroupActive = Boolean(selectedGroupId && activeGroup);

  // Calculate the total number of available samples based on active selection
  const maxAvailableSamples = useMemo(() => {
    if (isGroupActive) {
      // Return maximum sample count across all group member addresses
      const counts = Object.values(samplesByAddress).map(
        (arr) => arr?.length || 0,
      );
      return Math.max(...counts, 0);
    }
    return samples?.length || 0;
  }, [isGroupActive, samplesByAddress, samples]);

  // Set lower and upper bounds for the slider
  const minSliderVal = 10;
  const maxSliderVal = Math.max(maxAvailableSamples, minSliderVal);
  const currentSliderVal = Math.min(
    Math.max(dataLimit, minSliderVal),
    maxSliderVal,
  );

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-0 gap-3 overflow-hidden">
      {/* LEFT */}
      <TrackedAddresses
        addresses={addresses}
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedGroupId(null); // Clear active group selection when picking a single item
          selectAddress(id);
        }}
        onAdd={addTracking}
        onRemove={removeTracking}
        stats={stats}
        groups={groups}
        selectedGroupId={selectedGroupId}
        onSelectGroup={handleSelectGroup}
        onCreateGroup={handleCreateGroup}
        onUpdateGroup={handleUpdateGroup}
        onDeleteGroup={handleDeleteGroup}
      />

      {/* RIGHT */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        {loading && (
          <section className="rounded-lg border border-[#D7DDE2] bg-[#F9FAFA] p-6">
            <p className="text-sm text-[#748292]">Loading data logger...</p>
          </section>
        )}

        {!loading && !selectedAddress && !isGroupActive && (
          <section className="flex flex-1 items-center justify-center rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
            <div className="text-center">
              <p className="text-sm font-medium text-[#526577]">
                No tracked addresses or groups selected
              </p>
              <p className="mt-1 text-xs text-[#8A99A8]">
                Select a single address or a group from the side panel to view
                tracking data.
              </p>
            </div>
          </section>
        )}

        {!loading && (selectedAddress || isGroupActive) && (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            {/* GRAPH */}
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
              {/* HEADER */}
              <div className="flex min-h-[62px] shrink-0 items-center justify-between gap-3 border-b border-[#D7DDE2] px-4 py-3">
                <div className="flex flex-1 flex-row items-center gap-4">
                  <h1 className="min-w-0 truncate text-[16px] font-semibold text-[#17202B]">
                    {displayTitle}
                  </h1>

                  {!isGroupActive && selectedAddress && (
                    <div className="flex shrink-0 flex-row items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          selectedAddress.enabled
                            ? "bg-[#45C9A8]"
                            : "bg-gray-400"
                        }`}
                      />
                      <span
                        className={`text-xs ${
                          selectedAddress.enabled
                            ? "text-[#4D9A86]"
                            : "text-gray-500"
                        }`}
                      >
                        {selectedAddress.enabled ? "Tracking" : "Disabled"}
                      </span>
                    </div>
                  )}

                  {isGroupActive && (
                    <span className="rounded bg-[#EAF7F3] px-2 py-0.5 text-xs font-medium text-[#10B78D]">
                      Group View ({activeGroup?.addressIds.length} items)
                    </span>
                  )}
                </div>

                {/* SLIDER CONTROL */}
                <div className="flex shrink-0 items-center gap-3 rounded-lg border border-[#D7DDE2] bg-white px-3 py-1.5 shadow-2xs">
                  <div className="flex flex-row gap-3">
                    <span className="text-[11px] font-medium text-[#718091]">
                      Display Samples
                    </span>
                    <span className="text-xs font-bold text-[#17202B]">
                      {currentSliderVal}{" "}
                      <span className="text-[10px] font-normal text-[#8A99A8]">
                        / {maxAvailableSamples}
                      </span>
                    </span>
                  </div>
                  <div className="text-gray-300">|</div>
                  <div className="flex flex-row items-center gap-0.5">
                    <div className="flex justify-between text-[12px] text-[#A0AEC0]">
                      <span>{minSliderVal}</span>
                    </div>
                    <input
                      id="history-data-limit-slider"
                      type="range"
                      min={minSliderVal}
                      max={maxSliderVal}
                      value={currentSliderVal}
                      disabled={maxAvailableSamples === 0}
                      onChange={(e) => setDataLimit(Number(e.target.value))}
                      className="h-1.5 w-28 sm:w-36 cursor-pointer appearance-none rounded-lg 
                      bg-[#E2E8F0] accent-[#10B78D] disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <div className="flex justify-between text-[12px] text-[#A0AEC0]">
                      <span>{maxSliderVal}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* GRAPH */}
              <div className="min-h-0 flex-1 p-4">
                <HistoryChart
                  selectedRange={currentSliderVal}
                  samples={samples}
                  samplesByAddress={samplesByAddress}
                  addresses={addresses}
                />
              </div>
            </section>

            {/* RECENT SAMPLES (Hidden when viewing a group) */}
            {!isGroupActive && (
              <div className="min-h-0 flex-1 overflow-hidden">
                <RecentSamples
                  selectedRange={currentSliderVal}
                  samples={samples}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* ERROR DIALOG */}
      {error && <DataLoggerErrorDialog error={error} onOk={clearError} />}
    </div>
  );
};

export default DataLogger;
