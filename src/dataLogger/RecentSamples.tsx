import { useMemo } from "react";
import type { HistorySample } from "../types/dataLogger";

interface RecentSamplesProps {
  samples: HistorySample[];
  selectedRange: number; // Maximum number of samples to display
}

const RecentSamples = ({ samples, selectedRange }: RecentSamplesProps) => {
  const recentSamples = useMemo(() => {
    if (!samples.length) return [];

    return [...samples]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      )
      .slice(0, Math.max(0, Math.floor(selectedRange)));
  }, [samples, selectedRange]);

  return (
    <section className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border border-[#D7DDE2] bg-white">
      {/* HEADER */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#D7DDE2] px-4">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-[#17202B]">
            Recent Samples
          </h2>
        </div>
      </div>

      {/* SCROLL AREA */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4">
        {recentSamples.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-[#718091]">
            No samples found for the selected range.
          </div>
        ) : (
          <table className="w-full table-fixed border-collapse">
            <thead className="sticky top-0 z-10 bg-white">
              <tr className="h-9 border-b border-[#EEF1F3]">
                <th className="w-[15%] text-left text-[11px] font-medium uppercase tracking-wide text-[#718091]">
                  ID
                </th>

                <th className="w-[55%] text-left text-[11px] font-medium uppercase tracking-wide text-[#718091]">
                  Timestamp
                </th>

                <th className="w-[30%] text-left text-[11px] font-medium uppercase tracking-wide text-[#718091]">
                  Value
                </th>
              </tr>
            </thead>

            <tbody>
              {recentSamples.map((sample) => (
                <tr
                  key={sample.id}
                  className="h-8 border-b border-[#F0F2F4] last:border-0"
                >
                  <td className="truncate pr-2 text-xs text-[#526577]">
                    {sample.id}
                  </td>

                  <td className="truncate pr-2 text-xs text-[#526577]">
                    {sample.timestamp.replace("T", " ")}
                  </td>

                  <td className="truncate text-xs font-medium text-[#526577]">
                    {sample.value.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};

export default RecentSamples;
