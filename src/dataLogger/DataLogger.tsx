import { useDataLogger } from "../hooks/useDataLogger";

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
    selectAddress,
  } = useDataLogger();

  return (
    <div className="mx-4 mt-4 flex min-h-[calc(100vh-10rem)] gap-3">
      {/* LEFT */}
      <TrackedAddresses
        addresses={addresses}
        selectedId={selectedId}
        onSelect={selectAddress}
      />

      {/* RIGHT */}
      <main className="flex min-w-0 flex-1 flex-col gap-3">
        {selectedAddress && (
          <>
            {/* TOP PANEL */}
            <section className="overflow-hidden rounded-lg border border-[#D7DDE2] bg-[#F9FAFA]">
              {/* ADDRESS HEADER */}
              <div className="flex h-[62px] items-center justify-between border-b border-[#D7DDE2] px-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-full bg-[#EEF2F5]
                      text-[#344454]
                    "
                  >
                    ◇
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <h1 className="truncate text-[16px] font-semibold text-[#17202B]">
                        {selectedAddress.address}
                      </h1>

                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#45C9A8]" />

                        <span className="text-xs text-[#4D9A86]">Tracking</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* TIME RANGE */}
                <div className="flex shrink-0 items-center gap-1">
                  {["1 min", "5 min", "1 hour", "1 day"].map((range, index) => (
                    <button
                      key={range}
                      type="button"
                      className={`
                          h-9 rounded-lg border px-4 text-xs font-medium
                          ${
                            index === 0
                              ? "border-[#14C89B] bg-[#14C89B] text-white"
                              : "border-[#D7DDE2] bg-white text-[#526577] hover:bg-gray-50"
                          }
                        `}
                    >
                      {range}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="
                      ml-3 flex h-9 w-9
                      items-center justify-center
                      rounded-lg
                      text-lg text-[#526577]
                      hover:bg-gray-100
                    "
                  >
                    ↻
                  </button>
                </div>
              </div>

              {/* CONTENT */}
              <div className="space-y-3 p-4">
                {/* STATS */}
                <TrackingStats stats={stats} />

                {/* CHART */}
                <HistoryChart samples={samples} />
              </div>
            </section>

            {/* RECENT SAMPLES */}
            <RecentSamples samples={samples} />
          </>
        )}
      </main>
    </div>
  );
};

export default DataLogger;
