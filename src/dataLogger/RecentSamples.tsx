import type { HistorySample } from "../types/dataLogger";

interface RecentSamplesProps {
  samples: HistorySample[];
}

const RecentSamples = ({ samples }: RecentSamplesProps) => {
  const recentSamples = [...samples]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .slice(0, 5);

  return (
    <section className="rounded-lg border border-[#D7DDE2] bg-white">
      {/* HEADER */}
      <div className="flex h-14 items-center justify-between border-b border-[#D7DDE2] px-4">
        <div className="flex items-center gap-3">
          <span className="text-lg text-[#526577]">▤</span>

          <h2 className="text-sm font-semibold text-[#17202B]">
            Recent Samples
          </h2>
        </div>

        <button
          type="button"
          className="
            flex h-9 items-center gap-2
            rounded-lg border border-[#D7DDE2]
            bg-white px-3
            text-xs font-medium text-[#526577]
            hover:bg-gray-50
          "
        >
          ↻ Load More
        </button>
      </div>

      {/* TABLE */}
      <div className="px-4 pb-3">
        <table className="w-full border-collapse">
          <thead>
            <tr className="h-9 border-b border-[#EEF1F3]">
              <th className="text-left text-[11px] font-medium uppercase tracking-wide text-[#718091]">
                ID
              </th>

              <th className="text-left text-[11px] font-medium uppercase tracking-wide text-[#718091]">
                Timestamp
              </th>

              <th className="text-left text-[11px] font-medium uppercase tracking-wide text-[#718091]">
                Value
              </th>
            </tr>
          </thead>

          <tbody>
            {recentSamples.map((sample) => (
              <tr
                key={sample.id}
                className="h-7 border-b border-[#F0F2F4] last:border-0"
              >
                <td className="text-xs text-[#526577]">{sample.id}</td>

                <td className="text-xs text-[#526577]">
                  {sample.timestamp.replace("T", " ")}
                </td>

                <td className="text-xs font-medium text-[#526577]">
                  {sample.value.toFixed(1)} °C
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default RecentSamples;
