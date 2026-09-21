import { useDataLogger } from "../hooks/useDataLogger";

import DataLoggerErrorDialog from "./DataLoggerErrorDialog";
import TrackedAddresses from "./TrackedAddresses";
import TrackingStats from "./TrackingStats";
import HistoryChart from "./HistoryChart";
import RecentSamples from "./RecentSamples";

const DataLogger = () => {
  const {
    addresses,
    selectedId,
    selectedAddress,
    samples,
    stats,
    loading,
    error,
    selectAddress,
    addTracking,
    removeTracking,
    clearError,
  } = useDataLogger();

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-0 gap-3 overflow-hidden">
      {/* LEFT */}
      <TrackedAddresses
        addresses={addresses}
        selectedId={selectedId}
        onSelect={selectAddress}
        onAdd={addTracking}
        onRemove={removeTracking}
      />

      {/* RIGHT */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        {loading && (
          <section className="rounded-lg border border-[#D7DDE2] bg-[#F9FAFA] p-6">
            <p className="text-sm text-[#748292]">Loading data logger...</p>
          </section>
        )}

        {!loading && !selectedAddress && (
          <section className="flex flex-1 items-center justify-center rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
            <div className="text-center">
              <p className="text-sm font-medium text-[#526577]">
                No tracked addresses
              </p>

              <p className="mt-1 text-xs text-[#8A99A8]">
                Enter an ADS address and click Add to start tracking.
              </p>
            </div>
          </section>
        )}

        {!loading && selectedAddress && (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            {/* GRAPH - 50% */}
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
              {/* HEADER */}
              <div className="flex min-h-[62px] shrink-0 items-center justify-between border-b border-[#D7DDE2] px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <h1 className="truncate text-[16px] font-semibold text-[#17202B]">
                        {selectedAddress.address}
                      </h1>

                      <div className="flex shrink-0 items-center gap-2">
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
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  <TrackingStats stats={stats} />
                </div>
              </div>

              {/* GRAPH */}
              <div className="min-h-0 flex-1 p-4">
                <HistoryChart samples={samples} />
              </div>
            </section>

            {/* RECENT SAMPLES - 50% */}
            <div className="min-h-0 flex-1 overflow-hidden">
              <RecentSamples samples={samples} />
            </div>
          </div>
        )}
      </main>

      {/* ERROR DIALOG */}
      {error && <DataLoggerErrorDialog error={error} onOk={clearError} />}
    </div>
  );
};

export default DataLogger;
