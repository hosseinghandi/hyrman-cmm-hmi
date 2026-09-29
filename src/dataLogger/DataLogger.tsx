import { useState } from "react";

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
  const [dataLimit, setDataLimit] = useState<50 | 100>(50);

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
              <div className="flex min-h-[62px] shrink-0 items-center gap-3 border-b border-[#D7DDE2] px-4 py-3">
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

                <div className="flex shrink-0 items-center justify-end gap-2 text-xs text-[#718091]">
                  <label htmlFor="history-data-limit">Show last</label>
                  <select
                    id="history-data-limit"
                    value={dataLimit}
                    onChange={(event) =>
                      setDataLimit(Number(event.target.value) as 50 | 100)
                    }
                    className="rounded border border-[#D7DDE2] bg-white px-2 py-1 text-[#526577]"
                  >
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
              </div>

              {/* GRAPH */}
              <div className="min-h-0 flex-1 p-4">
                <HistoryChart
                  selectedRange={dataLimit}
                  samples={samples}
                  samplesByAddress={samplesByAddress}
                  addresses={addresses}
                />
              </div>
            </section>

            {/* RECENT SAMPLES (Hidden when viewing a group) */}
            {!isGroupActive && (
              <div className="min-h-0 flex-1 overflow-hidden">
                <RecentSamples selectedRange={dataLimit} samples={samples} />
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
